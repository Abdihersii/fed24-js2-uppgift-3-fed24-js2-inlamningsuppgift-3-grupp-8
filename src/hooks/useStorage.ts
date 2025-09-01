
import { useState } from 'react';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { storage, db } from '../services/Firebase';

export const useStorage = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Ladda upp en bild
  const uploadImage = async (
    file: File, 
    path: string = 'restaurants'
  ): Promise<{ success: boolean; url?: string; error?: string }> => {
    try {
      setUploading(true);
      
      // Skapa filnamn
      const fileName = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `${path}/${fileName}`);
      
      // Ladda upp filen
      const snapshot = await uploadBytes(storageRef, file);
      
      // Hämta URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      setUploading(false);
      return { success: true, url: downloadURL };
    } catch (error: any) {
      console.error('Error uploading image:', error);
      setUploading(false);
      return { success: false, error: error.message };
    }
  };

  // Ladda upp flera bilder
  const uploadMultipleImages = async (
    files: File[], 
    path: string = 'restaurants'
  ): Promise<{ success: boolean; urls?: string[]; error?: string }> => {
    try {
      setUploading(true);
      const urls: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(((i + 1) / files.length) * 100);
        
        const fileName = `${Date.now()}_${i}_${file.name}`;
        const storageRef = ref(storage, `${path}/${fileName}`);
        
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        urls.push(downloadURL);
      }
      
      setUploading(false);
      setUploadProgress(0);
      return { success: true, urls };
    } catch (error: any) {
      console.error('Error uploading multiple images:', error);
      setUploading(false);
      setUploadProgress(0);
      return { success: false, error: error.message };
    }
  };

  // Ta bort bild från Storage
  const deleteImage = async (imageUrl: string): Promise<{ success: boolean; error?: string }> => {
    try {

      // Extrahera filnamn från URL
      const urlParts = imageUrl.split('/');
      const fileName = urlParts[urlParts.length - 1].split('?')[0];
      
      const imageRef = ref(storage, `restaurants/${fileName}`);
      await deleteObject(imageRef);
      
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting image:', error);
      return { success: false, error: error.message };
    }
  };

  // Lägg till bild till restaurang
  const addImageToRestaurant = async (
    restaurantId: string, 
    imageUrl: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const restaurantRef = doc(db, 'restaurants', restaurantId);
      await updateDoc(restaurantRef, {
        images: arrayUnion(imageUrl),
        updatedAt: new Date()
      });
      
      return { success: true };
    } catch (error: any) {
      console.error('Error adding image to restaurant:', error);
      return { success: false, error: error.message };
    }
  };

  // Ta bort bild från restaurang
  const removeImageFromRestaurant = async (
    restaurantId: string, 
    imageUrl: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {

        
      // Ta bort från Firestore
      const restaurantRef = doc(db, 'restaurants', restaurantId);
      await updateDoc(restaurantRef, {
        images: arrayRemove(imageUrl),
        updatedAt: new Date()
      });
      
      // Ta bort från Storage
      await deleteImage(imageUrl);
      
      return { success: true };
    } catch (error: any) {
      console.error('Error removing image from restaurant:', error);
      return { success: false, error: error.message };
    }
  };

  return {
    uploading,
    uploadProgress,
    uploadImage,
    uploadMultipleImages,
    deleteImage,
    addImageToRestaurant,
    removeImageFromRestaurant
  };
};