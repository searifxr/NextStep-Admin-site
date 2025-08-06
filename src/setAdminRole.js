const admin = require('firebase-admin');
const serviceAccount = require('./futurefind-cc8f0-firebase-adminsdk-fbsvc-f6db6f78f6.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const uid = 'FDp2VI0YPscdauxiDX5jKiz45hG3';

admin.auth().setCustomUserClaims(uid, {
  roles: ['ADMIN']
}).then(() => {
  console.log(`Admin role set for UID: ${uid}`);
}).catch(error => {
  console.error('Error setting admin role:', error);
});
