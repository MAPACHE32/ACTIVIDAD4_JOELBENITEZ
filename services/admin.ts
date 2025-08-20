import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export async function ensureDefaultAdmin(email = 'admin@tienda.com', password = 'Admin123!') {
  try {
    // First, try to sign in (works if account already exists with this password)
    await signInWithEmailAndPassword(auth, email, password);
    return { created: false };
  } catch (e: any) {
    if (e?.code === 'auth/user-not-found') {
      // Create if it does not exist, then sign in
      await createUserWithEmailAndPassword(auth, email, password);
      await signInWithEmailAndPassword(auth, email, password);
      return { created: true };
    }
    // For wrong-password or operation-not-allowed, bubble up for UI to guide the user
    throw e;
  }
}


