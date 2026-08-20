import { getFirestore } from '../config/firebaseAdmin.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

/**
 * Add premium user to Firestore
 * Email: kdr_305314@akesp.net
 */
async function addPremiumUserToFirestore() {
  try {
    const db = getFirestore();
    
    if (!db) {
      console.error('❌ Firestore not available. Please check your Firebase Admin configuration.');
      console.log('Required environment variables:');
      console.log('- FIREBASE_PROJECT_ID');
      console.log('- FIREBASE_CLIENT_EMAIL');
      console.log('- FIREBASE_PRIVATE_KEY');
      process.exit(1);
    }

    const email = 'kdr_305314@akesp.net';
    const role = 'premium';
    const active = true;
    const createdAt = new Date().toISOString();

    console.log('Adding premium user to Firestore...');
    console.log(`Email: ${email}`);
    console.log(`Role: ${role}`);

    // Check if user already exists
    const premiumUsersRef = db.collection('premiumUsers');
    const snapshot = await premiumUsersRef.where('email', '==', email.toLowerCase()).limit(1).get();

    if (!snapshot.empty) {
      console.log('User already exists in premiumUsers collection. Updating...');
      
      const doc = snapshot.docs[0];
      await doc.ref.update({
        role,
        active,
        updatedAt: new Date().toISOString()
      });
      
      console.log('✅ Premium user updated successfully!');
      console.log(`Document ID: ${doc.id}`);
      return;
    }

    // Add new premium user
    const docRef = await premiumUsersRef.add({
      email: email.toLowerCase(),
      role,
      active,
      createdAt,
      updatedAt: createdAt
    });

    console.log('✅ Premium user added to Firestore successfully!');
    console.log(`Document ID: ${docRef.id}`);
    console.log(`Email: ${email}`);
    console.log(`Role: ${role}`);
    console.log(`Active: ${active}`);
    
  } catch (error) {
    console.error('❌ Error adding premium user to Firestore:', error);
    process.exit(1);
  }
}

// Run the script
addPremiumUserToFirestore().then(() => {
  console.log('\n✅ Script completed successfully.');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
