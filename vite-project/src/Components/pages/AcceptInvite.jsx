import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const AcceptInvite = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    password: '',
    confirmPassword: '',
    phone: '',
    department: '',
    studentId: '',
  });

  useEffect(() => {
    const validate = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/invites/validate/${token}`);
        const data = await res.json();
        if (data.success) setInvite(data.invite);
        else setError(data.message);
      } catch {
        setError('Failed to validate invite');
      }
      setLoading(false);
    };
    validate();
  }, [token]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/invites/accept/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          password: formData.password,
          phone: formData.phone,
          department: formData.department,
          studentId: formData.studentId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Account created! Redirecting to login...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  if (loading) return <div className="p-8 text-center">Validating invite...</div>;

  if (error)
    return (
      <div className="max-w-md mx-auto mt-16 p-6 bg-red-50 border border-red-200 rounded-lg text-center">
        <h2 className="text-xl font-bold text-red-800 mb-2">Invitation Error</h2>
        <p className="text-red-700 text-sm mb-4">{error}</p>
        <Link to="/login" className="text-blue-600 underline">Back to Login</Link>
      </div>
    );

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-2xl shadow-lg">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Complete Your Registration</h1>
      <p className="text-sm text-gray-500 mb-6">
        You've been invited as <strong className="text-blue-600">{invite.role}</strong>
      </p>

      <div className="mb-4 p-3 bg-blue-50 rounded text-sm">
        <p className="text-gray-600">Email (locked)</p>
        <p className="font-semibold text-gray-900">{invite.email}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Full Name" value={formData.name}
          onChange={handleChange} className="input-field" required />

        <input name="studentId" placeholder="Staff ID (optional)" value={formData.studentId}
          onChange={handleChange} className="input-field" />

        <input name="department" placeholder="Department" value={formData.department}
          onChange={handleChange} className="input-field" />

        <input name="phone" placeholder="Phone Number" value={formData.phone}
          onChange={handleChange} className="input-field" />

        <input type="password" name="password" placeholder="Password (min 8)"
          value={formData.password} onChange={handleChange}
          className="input-field" minLength={8} required />

        <input type="password" name="confirmPassword" placeholder="Confirm Password"
          value={formData.confirmPassword} onChange={handleChange}
          className="input-field" required />

        <button type="submit" className="w-full btn-primary py-2">
          Create Account
        </button>
      </form>
    </div>
  );
};

export default AcceptInvite;