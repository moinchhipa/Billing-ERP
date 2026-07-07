import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useModal } from '../context/ModalContext';
import Input from './ui/Input';
import Button from './ui/Button';

const ForgotPassword = () => {
  const { alert } = useModal();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      await alert("New passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/origin/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          currentPassword: formData.oldPassword,
          newPassword: formData.newPassword
        }),
      });

      const data = await response.json();
      if (response.ok) {
        await alert('Password updated successfully!');
        navigate('/'); 
      } else {
        await alert(data.message || 'Failed to update password');
      }
    } catch (error) {
      await alert('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-['DM_Sans',sans-serif]">
      <form 
        onSubmit={handleSubmit} 
        className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md space-y-6 border border-slate-100"
      >
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">Reset Password</h2>
        
        <div className="space-y-4">
          {['email', 'oldPassword', 'newPassword', 'confirmPassword'].map((field) => (
            <Input 
              key={field}
              name={field}
              label={field.replace(/([A-Z])/g, ' $1').replace(/^\w/, c => c.toUpperCase())}
              type={field.includes('Password') ? "password" : "email"}
              value={formData[field]}
              onChange={handleChange}
              required 
              height="h-11"
              className="rounded-xl border-slate-200"
            />
          ))}
        </div>

        <Button 
          type="submit" 
          loading={loading}
          text="Update Password"
          width="w-full"
          height="h-11"
          className="rounded-xl"
        />
      </form>
    </div>
  );
};

export default ForgotPassword;