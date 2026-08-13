import { Request, Response, NextFunction } from 'express';
import { auth, db } from '../../infrastructure/firebase';
import { z } from 'zod';
import { env } from '../../config/env';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// ─── Validation Schemas ──────────────────────────────────────────────────────

const loginSchema = z.object({
  identifier: z.string().optional(),
  username: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
});

const normalizeMobile = (mobile: string) => mobile.replace(/\D/g, '');

// ─── REGISTER STUDENT ────────────────────────────────────────────────────────

export const registerStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, phone, password, firstName, lastName } = registerSchema.parse(req.body);
    const normalizedMobile = phone ? normalizeMobile(phone) : null;
    const name = `${firstName} ${lastName}`.trim();

    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name,
    });
    const uid = userRecord.uid;

    await auth.setCustomUserClaims(uid, {
      role: 'student',
      tenantId: 'default_tenant',
    });

    const batch = db.batch();

    const profileRef = db.collection('student_profiles').doc(uid);
    batch.set(profileRef, {
      id: uid,
      rollNo: null,
      name,
      displayName: name,
      firstName,
      lastName,
      email,
      phoneNumber: normalizedMobile,
      tenantId: 'default_tenant',
      status: 'active',
      programMemberships: [],
      role: 'student',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: uid,
      updatedBy: uid,
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
    });

    const emailLookupRef = db.collection('identity_lookup').doc(email.toLowerCase());
    batch.set(emailLookupRef, { uid });

    if (normalizedMobile) {
      const mobileLookupRef = db.collection('identity_lookup').doc(normalizedMobile);
      batch.set(mobileLookupRef, { uid });
    }

    await batch.commit();

    res.status(201).json({
      status: 'success',
      data: { uid, email, phone: normalizedMobile, name, firstName, lastName, role: 'student' },
    });
  } catch (error: any) {
    next(error);
  }
};

// ─── LOGIN ───────────────────────────────────────────────────────────────────
// All credentials (including admin) are stored in Firestore with bcrypt hashes.
// No hardcoded passwords or demo bypasses.

export const loginStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = loginSchema.parse(req.body);
    const rawIdentifier = (body.identifier || body.username || body.email || body.phone || '').trim();
    const password = body.password;

    if (!rawIdentifier) {
      return res.status(400).json({ status: 'error', message: 'Username or identifier is required' });
    }

    const lowerIdentifier = rawIdentifier.toLowerCase();

    // ── 1. Check admin_users collection (super_admin / admin accounts) ────────
    let adminQuery = await db.collection('admin_users')
      .where('username', '==', rawIdentifier)
      .get();

    if (adminQuery.empty && lowerIdentifier !== rawIdentifier) {
      adminQuery = await db.collection('admin_users')
        .where('username', '==', lowerIdentifier)
        .get();
    }

    // Also try email field for admin
    if (adminQuery.empty) {
      adminQuery = await db.collection('admin_users')
        .where('email', '==', lowerIdentifier)
        .get();
    }

    let adminDoc = adminQuery.docs.find(doc => doc.data().isDeleted !== true);
    if (!adminDoc && !adminQuery.empty) {
      adminDoc = adminQuery.docs[0];
    }

    if (adminDoc) {
      const adminData = adminDoc.data();

      if (adminData.isDeleted === true) {
        return res.status(401).json({ status: 'error', message: 'Account has been deactivated' });
      }

      const passwordMatch = await bcrypt.compare(password, adminData.passwordHash);
      if (!passwordMatch) {
        return res.status(401).json({ status: 'error', message: 'Invalid username or password' });
      }

      const token = jwt.sign(
        {
          userId: adminDoc.id,
          user_id: adminDoc.id,
          email: adminData.email || '',
          name: adminData.name || adminData.username || '',
          role: adminData.role || 'admin',
          tenantId: adminData.tenantId || 'default_tenant',
          isAdmin: true,
        },
        env.JWT_SECRET,
        { expiresIn: '12h' }
      );

      return res.status(200).json({
        status: 'success',
        data: {
          token,
          refreshToken: null,
          expiresIn: '43200',
          userId: adminDoc.id,
          localId: adminDoc.id,
          role: adminData.role || 'admin',
          name: adminData.name || adminData.username || '',
          username: adminData.username || '',
          email: adminData.email || '',
        },
      });
    }

    // ── 2. Check users collection (student / staff accounts) ──────────────────
    let userQuery = await db.collection('users')
      .where('username', '==', rawIdentifier)
      .get();

    if (userQuery.empty && lowerIdentifier !== rawIdentifier) {
      userQuery = await db.collection('users')
        .where('username', '==', lowerIdentifier)
        .get();
    }

    let userDoc = userQuery.docs.find(doc => doc.data().isDeleted !== true);
    if (!userDoc && !userQuery.empty) {
      userDoc = userQuery.docs[0];
    }

    if (userDoc) {
      const userData = userDoc.data();

      if (userData.isDeleted === true) {
        return res.status(401).json({ status: 'error', message: 'User account has been deleted' });
      }

      // Support both bcrypt hashed and legacy plaintext passwords
      let passwordMatch = false;
      if (userData.passwordHash) {
        passwordMatch = await bcrypt.compare(password, userData.passwordHash);
      } else if (userData.password) {
        // Legacy plaintext — accept but upgrade to hash silently
        passwordMatch = userData.password === password;
        if (passwordMatch) {
          const hash = await bcrypt.hash(password, 12);
          await userDoc.ref.update({ passwordHash: hash, password: null });
        }
      }

      if (!passwordMatch) {
        return res.status(401).json({ status: 'error', message: 'Invalid username or password' });
      }

      let batchName = userData.batch || "";
      if (userData.studentId) {
        try {
          const sDoc = await db.collection('students').doc(userData.studentId).get();
          if (sDoc.exists) {
            batchName = sDoc.data()?.batch || "";
          }
        } catch (err) {}
      }

      const token = jwt.sign(
        {
          userId: userDoc.id,
          user_id: userDoc.id,
          email: userData.email || '',
          name: userData.name || userData.username || '',
          role: userData.role || 'student',
          tenantId: userData.tenantId || 'default_tenant',
          studentId: userData.studentId || null,
          username: userData.username || '',
          batch: batchName,
        },
        env.JWT_SECRET,
        { expiresIn: '12h' }
      );

      return res.status(200).json({
        status: 'success',
        data: {
          token,
          refreshToken: null,
          expiresIn: '43200',
          userId: userDoc.id,
          localId: userDoc.id,
          role: userData.role || 'student',
          name: userData.name || userData.username || '',
          email: userData.email || '',
          studentId: userData.studentId || null,
          username: userData.username || '',
          batch: batchName,
        },
      });
    }

    // ── 3. Check students collection directly (loginUsername / rollNumber) ─────
    let studentQuery = await db.collection('students')
      .where('loginUsername', '==', rawIdentifier)
      .get();

    if (studentQuery.empty) {
      studentQuery = await db.collection('students')
        .where('rollNumber', '==', rawIdentifier)
        .get();
    }

    if (studentQuery.empty && lowerIdentifier !== rawIdentifier) {
      studentQuery = await db.collection('students')
        .where('loginUsername', '==', lowerIdentifier)
        .get();
      if (studentQuery.empty) {
        studentQuery = await db.collection('students')
          .where('rollNumber', '==', lowerIdentifier)
          .get();
      }
    }

    let studentDoc = studentQuery.docs.find(doc => doc.data().isDeleted !== true);
    if (!studentDoc && !studentQuery.empty) {
      studentDoc = studentQuery.docs[0];
    }

    if (studentDoc) {
      const studentData = studentDoc.data();

      if (studentData.isDeleted === true) {
        return res.status(401).json({ status: 'error', message: 'User account has been deleted' });
      }

      // Support both bcrypt hashed and legacy plaintext passwords
      let passwordMatch = false;
      if (studentData.passwordHash) {
        passwordMatch = await bcrypt.compare(password, studentData.passwordHash);
      } else if (studentData.loginPassword) {
        // Legacy plaintext — accept but upgrade to hash silently
        passwordMatch = studentData.loginPassword === password;
        if (passwordMatch) {
          const hash = await bcrypt.hash(password, 12);
          await studentDoc.ref.update({ passwordHash: hash, loginPassword: null });
        }
      }

      if (!passwordMatch) {
        return res.status(401).json({ status: 'error', message: 'Invalid username or password' });
      }

      const batchName = studentData.batch || "";

      const token = jwt.sign(
        {
          userId: studentDoc.id,
          user_id: studentDoc.id,
          email: studentData.email || '',
          name: studentData.firstName && studentData.lastName
            ? `${studentData.firstName} ${studentData.lastName}`
            : studentData.loginUsername || studentData.rollNumber || 'Student',
          role: 'student',
          tenantId: 'default_tenant',
          studentId: studentDoc.id,
          username: studentData.loginUsername || studentData.rollNumber || '',
          batch: batchName,
        },
        env.JWT_SECRET,
        { expiresIn: '12h' }
      );

      return res.status(200).json({
        status: 'success',
        data: {
          token,
          refreshToken: null,
          expiresIn: '43200',
          userId: studentDoc.id,
          localId: studentDoc.id,
          role: 'student',
          name: studentData.firstName && studentData.lastName
            ? `${studentData.firstName} ${studentData.lastName}`
            : studentData.loginUsername || studentData.rollNumber || 'Student',
          email: studentData.email || '',
          studentId: studentDoc.id,
          username: studentData.loginUsername || studentData.rollNumber || '',
          batch: batchName,
        },
      });
    }

    // ── 4. Nothing found ──────────────────────────────────────────────────────
    return res.status(401).json({ status: 'error', message: 'Invalid username or password' });

  } catch (error: any) {
    next(error);
  }
};

// ─── GET FIREBASE TOKEN ───────────────────────────────────────────────────────

export const getFirebaseToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user || !user.userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const customToken = await auth.createCustomToken(user.userId, {
      role: user.role || 'student',
      tenantId: user.tenantId || 'default_tenant',
    });

    res.status(200).json({
      status: 'success',
      data: { token: customToken },
    });
  } catch (error: any) {
    next(error);
  }
};
