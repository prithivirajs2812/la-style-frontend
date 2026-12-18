// src/pages/Register.jsx
import toast from '../utils/toast';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../api/authApi';
import useAuthStore from '../store/useAuthStore';
import PasswordInput from '../components/common/PasswordInput';
import { registerSchema } from '../schemas/authSchemas';
import { validateForm } from '../utils/validateForm';

export default function Register() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', phone: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { success, errors } = validateForm(registerSchema, form);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    setLoading(true);
    try {
      const response = await registerUser(form);
      login(response.data);
      toast.success('Account created. Welcome to LA Style!');
      navigate('/');
    } catch (err) {
      const backendMessage = err.response?.data?.message;
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(backendMessage || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="font-display font-medium text-2xl text-brand-deep mb-1">Create Account</h1>
      <p className="text-gray-500 text-sm mb-6">Join LA Style today!</p>

      {error && (
        <div className="alert-error mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <input
              name="firstName" placeholder="First name" value={form.firstName}
              onChange={handleChange}
              className={`input ${fieldErrors.firstName ? 'input-error' : ''}`}
            />
            {fieldErrors.firstName && <p className="field-error">{fieldErrors.firstName}</p>}
          </div>
          <div>
            <input
              name="lastName" placeholder="Last name" value={form.lastName}
              onChange={handleChange}
              className={`input ${fieldErrors.lastName ? 'input-error' : ''}`}
            />
            {fieldErrors.lastName && <p className="field-error">{fieldErrors.lastName}</p>}
          </div>
        </div>

        <div>
          <input
            name="email" type="email" placeholder="Email" value={form.email}
            onChange={handleChange}
            className={`input ${fieldErrors.email ? 'input-error' : ''}`}
          />
          {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
        </div>

        <div>
          <input
            name="phone" placeholder="Phone" value={form.phone}
            onChange={handleChange}
            className={`input ${fieldErrors.phone ? 'input-error' : ''}`}
          />
          {fieldErrors.phone && <p className="field-error">{fieldErrors.phone}</p>}
        </div>

        <div>
          <PasswordInput
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required={false}
          />
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>

        <button
          type="submit" disabled={loading}
          className="pop-btn text-center w-full disabled:opacity-60"
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-link font-semibold hover:underline">
          Login
        </Link>
      </p>
    </>
  );
}
