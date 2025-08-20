import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCgdTY34DUKqiTST9qM7VoHYUbrfa9bMMY',
  authDomain: 'actividad4-59d8a.firebaseapp.com',
  projectId: 'actividad4-59d8a',
  storageBucket: 'actividad4-59d8a.firebasestorage.app',
  messagingSenderId: '385884303424',
  appId: '1:385884303424:web:b61d6aab3784ef28872fa5'
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);


