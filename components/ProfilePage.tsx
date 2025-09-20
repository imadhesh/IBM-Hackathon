import React, { useState, useRef } from 'react';
import type { User } from '../types';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';
import { LogOutIcon } from './icons/LogOutIcon';
import { UserIcon } from './icons/UserIcon';
import { EditIcon } from './icons/EditIcon';
import { SaveIcon } from './icons/SaveIcon';

interface ProfilePageProps {
  user: User;
  onLogout: () => void;
  onBackToApp: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onLogout, onBackToApp, onUpdateUser }) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Omit<User, 'stats' | 'history' | 'planner' | 'isVerified'>>({
    email: user.email,
    name: user.name,
    profilePictureUrl: user.profilePictureUrl || '',
    mobile: user.mobile || '',
    dob: user.dob || '',
    education: user.education || '',
    location: user.location || { city: '', state: '', region: '' },
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        location: {
            ...prev.location,
            [name]: value,
        }
    }));
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData(prev => ({ ...prev, profilePictureUrl: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const updatedUser: User = { ...user, ...formData };
    onUpdateUser(updatedUser);
    setIsEditMode(false);
  };
  
  const FormField: React.FC<{label: string, name: string, value: string | undefined, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, placeholder?: string}> = 
    ({ label, name, value, onChange, type = 'text', placeholder }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
        {isEditMode ? (
            <input
                type={type}
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
        ) : (
            <p className="text-slate-800 dark:text-slate-200 p-2 bg-slate-50 dark:bg-gray-900/50 rounded-md min-h-[42px]">{value || <span className="text-slate-400 dark:text-slate-500 italic">Not set</span>}</p>
        )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <main className="container mx-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <button 
            onClick={onBackToApp} 
            className="flex items-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors mb-6"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <div className="bg-white dark:bg-gray-900 p-8 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 pb-8 border-b border-slate-200 dark:border-gray-700">
              <div className="relative">
                {formData.profilePictureUrl ? (
                    <img src={formData.profilePictureUrl} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-purple-200 dark:border-purple-500" />
                ) : (
                    <div className="w-24 h-24 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center border-4 border-purple-200 dark:border-purple-500">
                        <UserIcon className="w-12 h-12 text-purple-500 dark:text-purple-400" />
                    </div>
                )}
                {isEditMode && (
                    <>
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleProfilePictureChange} className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-purple-600 text-white rounded-full p-2 hover:bg-purple-700 transition-colors">
                            <EditIcon className="w-4 h-4" />
                        </button>
                    </>
                )}
              </div>
              <div className="flex-grow text-center sm:text-left">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{formData.name}</h2>
                <p className="text-slate-500 dark:text-slate-400">{formData.email}</p>
              </div>
              <div className="flex-shrink-0">
                {isEditMode ? (
                    <button onClick={handleSave} className="flex items-center justify-center gap-2 py-2 px-4 rounded-md shadow-sm text-sm font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors">
                       <SaveIcon className="w-5 h-5" />
                       <span>Save Changes</span>
                    </button>
                ) : (
                    <button onClick={() => setIsEditMode(true)} className="flex items-center justify-center gap-2 py-2 px-4 rounded-md shadow-sm text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 transition-colors">
                        <EditIcon className="w-5 h-5" />
                        <span>Edit Profile</span>
                    </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Full Name" name="name" value={formData.name} onChange={handleInputChange} placeholder="Your full name" />
                <FormField label="Mobile Number" name="mobile" value={formData.mobile} onChange={handleInputChange} placeholder="e.g., +1 123-456-7890" />
                <FormField label="Date of Birth" name="dob" value={formData.dob} onChange={handleInputChange} type="date" />
                <FormField label="Education" name="education" value={formData.education} onChange={handleInputChange} placeholder="e.g., Computer Science B.S." />
                <FormField label="City" name="city" value={formData.location?.city} onChange={handleLocationChange} placeholder="e.g., San Francisco"/>
                <FormField label="State / Province" name="state" value={formData.location?.state} onChange={handleLocationChange} placeholder="e.g., California"/>
                <FormField label="Region / Country" name="region" value={formData.location?.region} onChange={handleLocationChange} placeholder="e.g., USA" />
            </div>

            <div className="border-t border-slate-200 dark:border-gray-700 pt-6 mt-8">
              <button 
                onClick={onLogout}
                className="w-full max-w-xs mx-auto flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                <LogOutIcon className="w-5 h-5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;