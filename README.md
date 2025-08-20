# Tienda Móvil (Expo + React Native + Firebase)

Aplicación móvil híbrida (Android, iOS y Web) con catálogo, carrito, pedidos y autenticación. Usa Firebase (Auth + Firestore) y roles (admin/cliente).

## Requisitos
- Node.js 18/20
- npm (o pnpm)
- Dispositivo Android/iOS con Expo Go o emulador Android
- Proyecto en Firebase

## Instalación
```bash
# Clonar
git clone <URL_DEL_REPOSITORIO>
cd tienda-movil

# Instalar dependencias
npm install
```

## Configuración de Firebase
1) Crea un proyecto en Firebase.
2) Habilita Email/Password:
   - Firebase Console → Authentication → Sign-in method → Email/Password → Enable
3) Crea Firestore:
   - Firebase Console → Firestore Database → Crear base de datos
4) Crea una app Web y copia las credenciales (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
5) Edita `firebaseConfig.ts` y pega tus credenciales:
```ts
// firebaseConfig.ts
export const firebaseApp = initializeApp({
  apiKey: 'TU_API_KEY',
  authDomain: 'TU_AUTH_DOMAIN',
  projectId: 'TU_PROJECT_ID',
  storageBucket: 'TU_STORAGE_BUCKET',
  messagingSenderId: 'TU_MESSAGING_SENDER_ID',
  appId: 'TU_APP_ID',
});
```

Reglas de Firestore (desarrollo sugerido):
```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }

    match /products/{doc} {
      allow read: if true;
      allow write: if isSignedIn();
    }
    match /orders/{doc} {
      allow read, write: if isSignedIn();
    }
    match /diagnostics/{doc} {
      allow read, write: if isSignedIn();
    }
    match /{document=**} {
      allow read: if true;
    }
  }
}
```

Para producción (solo admin puede escribir `products`):
```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }
    function isAdmin() { return request.auth.token.email.matches('admin@tienda.com'); }
    match /products/{doc} { allow read: if true; allow write: if isSignedIn() && isAdmin(); }
    match /orders/{doc} { allow read, write: if isSignedIn(); }
    match /{document=**} { allow read: if true; }
  }
}
```

## Roles / Admin
- Admins definidos por email en `config/roles.ts` (por defecto `admin@tienda.com`).
- En Login, botón “Entrar como Admin por defecto” intenta iniciar (o crear si no existe) con:
  - Email: `admin@tienda.com`
  - Password: `Admin123!`

## Ejecutar
```bash
# Servidor de desarrollo (elige una opción)
npm run start

# Android (emulador o Expo Go)
npm run android

# Web
npm run web
```

## Uso
- Regístrate o usa el admin por defecto.
- Productos: lista y añade al carrito. Botón “Cargar ejemplos” si no hay datos.
- Carrito → Checkout: guarda pedido en Firestore.
- Pedidos: historial del usuario autenticado.
- Admin: crear/editar/eliminar productos; visible solo para correos admin.

## Estructura
- `App.tsx`: navegación y providers
- `firebaseConfig.ts`: credenciales
- `context/`: `AuthContext.tsx`, `CartContext.tsx`
- `screens/`: Login, Register, Products, Cart, Checkout, Orders, AdminDashboard, AdminProductForm
- `services/`: `firestore.ts` (CRUD y seed), `admin.ts` (admin por defecto)
- `config/roles.ts`: correos admin
- `types.ts`: tipos (Product, Order)

## Solución de problemas
- auth/operation-not-allowed: habilita Email/Password
- auth/wrong-password: la cuenta ya existe con otra contraseña
- PERMISSION_DENIED: revisa reglas y que estés autenticado
- invalid-api-key/appId: revisa `firebaseConfig.ts`
- Emulador sin internet: verifica conexión/red

## Licencia
Proyecto educativo. Ajusta antes de publicar.
