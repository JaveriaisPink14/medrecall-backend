import crypto from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const IV_LENGTH = 16;

// ============================
// ENCRYPT TEXT
// ============================
export const encryptText = (text) => {
  if (!text) return null;
  
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(ENCRYPTION_KEY, 'hex'),
      iv
    );
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Encryption error:', error);
    return null;
  }
};

// ============================
// DECRYPT TEXT
// ============================
export const decryptText = (encryptedText) => {
  if (!encryptedText) return null;
  
  try {
    const parts = encryptedText.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(ENCRYPTION_KEY, 'hex'),
      iv
    );
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};

// ============================
// ENCRYPT OBJECT
// ============================
export const encryptObject = (obj) => {
  if (!obj) return null;
  
  try {
    const jsonString = JSON.stringify(obj);
    return encryptText(jsonString);
  } catch (error) {
    console.error('Object encryption error:', error);
    return null;
  }
};

// ============================
// DECRYPT OBJECT
// ============================
export const decryptObject = (encryptedObj) => {
  if (!encryptedObj) return null;
  
  try {
    const decrypted = decryptText(encryptedObj);
    return JSON.parse(decrypted);
  } catch (error) {
    console.error('Object decryption error:', error);
    return null;
  }
};