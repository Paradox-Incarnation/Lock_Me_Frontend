import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Unlock, Lock, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Marquee } from './Marquee';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const Receiver = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [linkExists, setLinkExists] = useState(null);

  useEffect(() => {
    checkLinkExists();
  }, [id]);

  const checkLinkExists = async () => {
    try {
      const response = await axios.get(`${API}/check/${id}`);
      setLinkExists(response.data.exists);
      if (!response.data.exists) {
        setError(response.data.message || 'This link has expired or does not exist.');
      }
    } catch (error) {
      console.error('Error checking link:', error);
      setLinkExists(false);
      setError('This link has expired or does not exist.');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const convertImageToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result
          .replace('data:', '')
          .replace(/^.+,/, '');
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleVerify = async () => {
    if (!image) {
      setError('Please upload an image to unlock the message');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const base64 = await convertImageToBase64(image);
      const response = await axios.post(`${API}/verify/${id}`, {
        imageBase64: base64
      });

      if (response.data.success) {
        setMessage(response.data.message);
        setUnlocked(true);
        
        // Trigger confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#F97316', '#0EA5E9', '#8B5CF6', '#10B981']
        });
      } else {
        setError(response.data.message || 'Incorrect image. Please try again.');
      }
    } catch (error) {
      console.error('Error verifying image:', error);
      setError('Incorrect image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (linkExists === false) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <Marquee text="LockWithMe" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 max-w-md mx-auto px-4 text-center space-y-6"
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-3xl font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Link Expired or Invalid
          </h2>
          <p className="text-gray-400">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 glow-orange"
          >
            Create Your Own Link
          </button>
        </motion.div>
      </div>
    );
  }

  if (linkExists === null) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <Marquee text="LockWithMe" />
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <Marquee text="LockWithMe" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="space-y-12"
        >
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-full bg-cyan-500 flex items-center justify-center">
              {unlocked ? (
                <Unlock className="w-10 h-10 text-white" />
              ) : (
                <Lock className="w-10 h-10 text-white" />
              )}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-cyan-500" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {unlocked ? 'Message Unlocked!' : 'Unlock Secret Message'}
            </h1>
            <p className="text-lg text-gray-300 max-w-xl mx-auto">
              {unlocked
                ? 'The message has been revealed!'
                : 'Upload the correct image to reveal the hidden message'}
            </p>
          </div>

          {!unlocked ? (
            <div className="space-y-8 max-w-xl mx-auto">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-mono tracking-wider uppercase opacity-70 mb-4 text-center">
                  Upload The Key Image
                </label>
                <label
                  htmlFor="verify-image-upload"
                  className="upload-zone block border-2 border-dashed border-white/20 rounded-3xl p-12 text-center cursor-pointer group"
                  data-testid="verify-image-upload-zone"
                >
                  <input
                    id="verify-image-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleImageUpload}
                    className="hidden"
                    data-testid="verify-image-input"
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="image-preview mx-auto" />
                  ) : (
                    <div className="space-y-4">
                      <Upload className="w-12 h-12 mx-auto text-gray-400 group-hover:text-cyan-500 transition-colors" />
                      <p className="text-gray-400 group-hover:text-gray-300 transition-colors">
                        Click to upload PNG or JPG
                      </p>
                    </div>
                  )}
                </label>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-center"
                  data-testid="error-message"
                >
                  {error}
                </motion.div>
              )}

              {/* Verify Button */}
              <button
                onClick={handleVerify}
                disabled={loading || !image}
                className="btn-primary w-full rounded-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold px-8 py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 glow-blue"
                style={{ fontFamily: 'Outfit, sans-serif' }}
                data-testid="verify-button"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Unlock className="w-5 h-5" />
                    Unlock Message
                  </>
                )}
              </button>

              {/* Locked Message Preview */}
              <div className="p-8 rounded-3xl glass-pane text-center space-y-4">
                <Lock className="w-8 h-8 mx-auto text-gray-500 animate-pulse" />
                <p className="text-gray-500 blur-sm select-none">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.
                </p>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-8 max-w-2xl mx-auto"
            >
              <div className="p-10 rounded-3xl glass-pane glow-blue" data-testid="unlocked-message">
                <p className="text-2xl leading-relaxed text-center" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {message}
                </p>
              </div>

              <div className="text-center space-y-4">
                <button
                  onClick={() => navigate('/')}
                  className="btn-primary rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 glow-orange inline-block"
                >
                  Create Your Own Secure Link
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};