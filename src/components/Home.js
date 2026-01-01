import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Lock, Copy, Check, Loader2 } from 'lucide-react';
import axios from 'axios';
import { Marquee } from './Marquee';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const Home = () => {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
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

  const handleGenerateLink = async () => {
    if (!image || !message.trim()) {
      alert('Please upload an image and enter a message');
      return;
    }

    setLoading(true);
    try {
      const base64 = await convertImageToBase64(image);
      const response = await axios.post(`${API}/encrypt`, {
        imageBase64: base64,
        message: message.trim()
      });

      const link = `${window.location.origin}/share/${response.data.linkId}`;
      setGeneratedLink(link);
    } catch (error) {
      console.error('Error generating link:', error);
      alert('Failed to generate link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative">
      <Marquee text="LockWithMe" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left side - Hero */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <h1 className="text-6xl md:text-8xl font-bold tracking-tighter text-orange-500" style={{ fontFamily: 'Outfit, sans-serif' }}>
                LockWithMe
              </h1>
              <p className="text-lg md:text-xl text-gray-300 leading-relaxed max-w-xl">
                Secure your messages with the power of images. Share encrypted data that only the right image can unlock.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-pane">
                <Lock className="w-4 h-4 text-orange-500" />
                <span>SHA-256 Encrypted</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-pane">
                <span className="text-orange-500">⏱</span>
                <span>24h Expiry</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-pane">
                <span className="text-cyan-500">🔐</span>
                <span>No Login Required</span>
              </div>
            </div>
          </motion.div>

          {/* Right side - Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="space-y-8"
          >
            {!generatedLink ? (
              <div className="space-y-8">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-mono tracking-wider uppercase opacity-70 mb-4">
                    Upload Your Key Image
                  </label>
                  <label
                    htmlFor="image-upload"
                    className="upload-zone block border-2 border-dashed border-white/20 rounded-3xl p-12 text-center cursor-pointer group"
                    data-testid="image-upload-zone"
                  >
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={handleImageUpload}
                      className="hidden"
                      data-testid="image-input"
                    />
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="image-preview mx-auto" />
                    ) : (
                      <div className="space-y-4">
                        <Upload className="w-12 h-12 mx-auto text-gray-400 group-hover:text-orange-500 transition-colors" />
                        <p className="text-gray-400 group-hover:text-gray-300 transition-colors">
                          Click to upload PNG or JPG
                        </p>
                      </div>
                    )}
                  </label>
                </div>

                {/* Message Input */}
                <div>
                  <label className="block text-sm font-mono tracking-wider uppercase opacity-70 mb-4">
                    Your Secret Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message here..."
                    rows={4}
                    className="w-full bg-transparent border-b-2 border-white/20 focus:border-orange-500 outline-none px-0 py-4 text-xl font-light placeholder:text-white/20 transition-colors resize-none"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                    data-testid="message-input"
                  />
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerateLink}
                  disabled={loading || !image || !message.trim()}
                  className="btn-primary w-full rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 glow-orange"
                  style={{ fontFamily: 'Outfit, sans-serif' }}
                  data-testid="generate-link-button"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Encrypting...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Generate Secure Link
                    </>
                  )}
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 p-8 rounded-3xl glass-pane glow-blue"
              >
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    Link Generated!
                  </h3>
                  <p className="text-gray-400">
                    Share this link with anyone. They'll need the same image to unlock your message.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 font-mono text-sm break-all">
                    {generatedLink}
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className="w-full rounded-full border border-white/20 hover:bg-white/10 transition-all px-8 py-4 flex items-center justify-center gap-3"
                    data-testid="copy-link-button"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 text-green-500" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Copy Link
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={() => {
                    setGeneratedLink('');
                    setImage(null);
                    setImagePreview(null);
                    setMessage('');
                  }}
                  className="w-full text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Create Another Link
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};