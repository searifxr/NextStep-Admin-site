import React, { useState, useEffect } from 'react';
import { db, auth } from './config';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getDocs } from 'firebase/firestore';
import { signInWithPopup } from 'firebase/auth';
import { googleProvider } from './config'; 
import './App.css';

interface CustomClaims {
  roles?: string[];
}

function App() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleGoogleSignIn = async () => {
    try {
          const result = await signInWithPopup(auth, googleProvider);
          const user = result.user;
    
          const idTokenResult = await user.getIdTokenResult();
          const claims = idTokenResult.claims as CustomClaims;
    
          if (claims.roles?.includes('ADMIN')) {
            setIsAuthenticated(true);
            setError(null);
          } else {
            setError('You do not have admin privileges');
            await auth.signOut();
          }
        } catch (error) {
          setError('Google Sign-in failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
        }
  };  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idTokenResult = await userCredential.user.getIdTokenResult();
      const claims = idTokenResult.claims as CustomClaims;
      
      if (claims.roles?.includes('ADMIN')) {
        setIsAuthenticated(true);
        setError(null);
      } else {
        setError('You do not have admin privileges');
        await auth.signOut();
      }
    } catch (error) {
      setError('Authentication failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleFileUpload = async(event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setError(null);
      setMessage('Reading file...');
      
      const fileContent = await file.text();
      const jsonData = JSON.parse(fileContent);

      if (!Array.isArray(jsonData)) {
        throw new Error('Uploaded file must contain an array of opportunities');
      }

      setMessage('Preparing to upload opportunities...');
      const opportunitiesRef = collection(db, 'Opportunites_test');
      const batch = writeBatch(db);
      
      const snapshot = await getDocs(opportunitiesRef);
      const existingCount = snapshot.size;  

      jsonData.forEach((item, index) => {
        const docId = `Manual_Upload_${existingCount+index}`;
        const docRef = doc(opportunitiesRef, docId);
        batch.set(docRef, {
          complexity: "Intermediate",
          description: item.description || "",
          duration: item.duration || "Varies",
          eligibility: item.eligibility || "All Students",
          gradeLevel: {
            lowerBound: Number(item.gradeLevel?.lowerBound) || 9,
            upperBound: Number(item.gradeLevel?.upperBound) || 12
          },
          id: docId,
          interests: item.interests || "",
          isActive: true,
          isPaid: Boolean(item.isPaid) || false,
          lastUpdated: Date.now(),
          location: {
            city: item.location?.city || "Remote",
            country: item.location?.country || "USA"
          },
          minimumAge: Number(item.minimumAge) || 16,
          mode: item.mode || "In Person",
          organization: item.organization || "Unknown Organization",
          organizationData: {
            name: item.organizationData?.name || "Unknown Organization"
          },
          postedDate: Date.now(),
          recommendedSkills: Array.isArray(item.recommendedSkills) ? item.recommendedSkills : [],
          requiredSkills: Array.isArray(item.requiredSkills) ? item.requiredSkills : [],
          schedule: item.schedule || "Not specified",
          seasonAvailability: item.seasonAvailability || "Summer",
          tags: Array.isArray(item.tags) ? item.tags : [],
          title: item.title || "",
          type: "Internship",
          url: item.url || ""
        });
      });
      
      setMessage('Uploading to Firestore...');
      await batch.commit();
      setMessage(`Successfully uploaded ${jsonData.length} opportunities`);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Error details:', {
        message: errorMessage,
        fullError: error
      });
      setError(errorMessage);
      setMessage('');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="App">
        <h1>Admin Login</h1>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Login</button>
        </form>
        <button onClick={handleGoogleSignIn}>Sign in with Google</button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </div>
    );
  }

  return (
    <div className="App">
      <h1>Upload JSON file</h1>
      <input
        type="file"
        accept='.json'
        onChange={handleFileUpload}
      />
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}

export default App;
