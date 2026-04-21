import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Upload, Trash2, Image, Loader } from 'lucide-react';
import { churchesAPI, eventsAPI, getImageUrl } from '../services/api';

const ImageUploadModal = ({ item, itemType, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');

  // Get existing images
  const existingImages = item.images || [];
  const api = itemType === 'church' ? churchesAPI : eventsAPI;

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const maxImages = 10;
    const currentCount = existingImages.length + selectedFiles.length;
    const remainingSlots = maxImages - currentCount;
    const filesToAdd = files.slice(0, remainingSlots);

    if (filesToAdd.length < files.length) {
      setError(t('admin.maxImagesError', 'Maximum 10 images allowed'));
    }

    const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));
    setSelectedFiles(prev => [...prev, ...filesToAdd]);
    setFilePreviews(prev => [...prev, ...newPreviews]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeSelectedFile = (index) => {
    URL.revokeObjectURL(filePreviews[index]);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setFilePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setError('');

    try {
      await api.uploadImages(item._id, selectedFiles);
      // Clear selected files
      filePreviews.forEach(url => URL.revokeObjectURL(url));
      setSelectedFiles([]);
      setFilePreviews([]);
      onSuccess();
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || t('admin.uploadError', 'Failed to upload images'));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (index) => {
    setDeleting(index);
    setError('');

    try {
      await api.deleteImage(item._id, index);
      onSuccess();
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.response?.data?.error || t('admin.deleteError', 'Failed to delete image'));
    } finally {
      setDeleting(null);
    }
  };

  const accentColor = itemType === 'church' ? 'burgundy' : 'amber';

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[2100] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full my-4 animate-fade-in-scale flex flex-col max-h-[calc(100vh-2rem)]">
        {/* Header */}
        <div className={`bg-gradient-to-r ${itemType === 'church' ? 'from-burgundy-600 to-bronze-600' : 'from-amber-600 to-orange-600'} px-6 py-4 flex items-center justify-between flex-shrink-0 rounded-t-2xl`}>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Image className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {t('admin.manageImages', 'Manage Images')}
              </h2>
              <p className="text-white/80 text-sm truncate max-w-[200px]">
                {item.name?.bg || item.name?.en}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="mb-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                {t('admin.existingImages', 'Existing Images')} ({existingImages.length})
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {existingImages.map((img, index) => (
                  <div key={index} className="relative group aspect-square">
                    <img
                      src={getImageUrl(img)}
                      alt={`Image ${index + 1}`}
                      className="w-full h-full object-cover rounded-lg border-2 border-gray-200"
                    />
                    <button
                      onClick={() => handleDeleteImage(index)}
                      disabled={deleting !== null}
                      className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                    >
                      {deleting === index ? (
                        <Loader className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Images to Upload */}
          {filePreviews.length > 0 && (
            <div className="mb-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                {t('admin.newImages', 'New Images')} ({filePreviews.length})
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {filePreviews.map((preview, index) => (
                  <div key={index} className="relative group aspect-square">
                    <img
                      src={preview}
                      alt={`New ${index + 1}`}
                      className={`w-full h-full object-cover rounded-lg border-2 border-${accentColor}-300`}
                    />
                    <button
                      onClick={() => removeSelectedFile(index)}
                      className="absolute top-1 right-1 p-1.5 bg-gray-700 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Area */}
          <div className="mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              id="image-upload-modal"
            />
            <label
              htmlFor="image-upload-modal"
              className={`flex items-center justify-center px-4 py-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-${accentColor}-500 hover:bg-${accentColor}-50 transition-colors cursor-pointer ${existingImages.length + selectedFiles.length >= 10 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Upload className="w-5 h-5 mr-2 text-gray-500" />
              <span className="text-gray-600">
                {t('admin.clickToSelect', 'Click to select images')}
              </span>
            </label>
            <p className="text-xs text-gray-500 mt-2 text-center">
              {t('admin.imageFormats', 'JPEG, PNG, GIF, WebP. Max 5MB each, up to 10 images.')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-200 flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
          >
            {t('common.close', 'Close')}
          </button>
          {selectedFiles.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-white transition-all flex items-center justify-center space-x-2 ${itemType === 'church' ? 'bg-burgundy-600 hover:bg-burgundy-700' : 'bg-amber-600 hover:bg-amber-700'} ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {uploading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>{t('admin.uploading', 'Uploading...')}</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>{t('admin.uploadCount', `Upload ${selectedFiles.length} image(s)`)}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageUploadModal;
