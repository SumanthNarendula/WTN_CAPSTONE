import { useState } from 'react';

const INITIAL_FORM = {
  name: '',
  rollNumber: '',
  email: '',
  department: '',
  gender: '',
  marks: '',
};

const DEPARTMENTS = ['CSE', 'ECE', 'IT', 'EEE', 'MECH'];

function validateField(name, value) {
  switch (name) {
    case 'name':
      if (!value.trim()) return 'Full name is required.';
      if (value.trim().length < 3) return 'Name must be at least 3 characters.';
      if (!/^[a-zA-Z\s.]+$/.test(value.trim())) {
        return 'Name may only contain letters, spaces, and periods.';
      }
      return '';

    case 'rollNumber':
      if (!value.trim()) return 'Roll number is required.';
      if (!/^[A-Za-z0-9]{6,12}$/.test(value.trim())) {
        return 'Roll number must be 6–12 alphanumeric characters (e.g., 22CSE101).';
      }
      return '';

    case 'email':
      if (!value.trim()) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) {
        return 'Please enter a valid email address.';
      }
      return '';

    case 'department':
      if (!value) return 'Please select a department.';
      return '';

    case 'gender':
      if (!value) return 'Please select a gender.';
      return '';

    case 'marks': {
      if (value === '') return 'Marks are required.';
      const num = Number(value);
      if (Number.isNaN(num) || num < 0 || num > 100) {
        return 'Marks must be a number between 0 and 100.';
      }
      return '';
    }

    default:
      return '';
  }
}

function ControlledStudentForm({ onAddStudent }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitMessage, setSubmitMessage] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSubmitMessage('');

    // Real-time validation once a field is touched or edited
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    const allTouched = {};
    Object.keys(formData).forEach((key) => {
      allTouched[key] = true;
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setTouched(allTouched);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setSubmitMessage('');
      return;
    }

    onAddStudent({
      id: Date.now(),
      ...formData,
      rollNumber: formData.rollNumber.trim().toUpperCase(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      marks: Number(formData.marks),
      source: 'Controlled',
    });

    setSubmitMessage(`Student "${formData.name.trim()}" registered successfully!`);
    setFormData(INITIAL_FORM);
    setErrors({});
    setTouched({});
  }

  function handleReset() {
    setFormData(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSubmitMessage('');
  }

  function getInputClass(fieldName) {
    if (!touched[fieldName]) return 'input';
    return errors[fieldName] ? 'input input-error' : 'input input-valid';
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Student Registration Form</h2>
        <span className="tag tag-controlled">Controlled (useState)</span>
      </div>

      <p className="render-note" style={{ borderLeftColor: 'var(--primary)' }}>
        Every keystroke updates React state and triggers instant field-level
        validation before submit.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="ctrl-name">Full Name *</label>
          <input
            id="ctrl-name"
            name="name"
            type="text"
            className={getInputClass('name')}
            placeholder="e.g., Aarav Sharma"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.name && errors.name && (
            <span className="error-msg">{errors.name}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="ctrl-roll">Roll Number *</label>
          <input
            id="ctrl-roll"
            name="rollNumber"
            type="text"
            className={getInputClass('rollNumber')}
            placeholder="e.g., 22CSE101"
            value={formData.rollNumber}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.rollNumber && errors.rollNumber && (
            <span className="error-msg">{errors.rollNumber}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="ctrl-email">Email Address *</label>
          <input
            id="ctrl-email"
            name="email"
            type="email"
            className={getInputClass('email')}
            placeholder="e.g., aarav@college.edu"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.email && errors.email && (
            <span className="error-msg">{errors.email}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="ctrl-dept">Department *</label>
          <select
            id="ctrl-dept"
            name="department"
            className={
              touched.department
                ? errors.department
                  ? 'select input-error'
                  : 'select input-valid'
                : 'select'
            }
            value={formData.department}
            onChange={handleChange}
            onBlur={handleBlur}
          >
            <option value="">-- Select Department --</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {touched.department && errors.department && (
            <span className="error-msg">{errors.department}</span>
          )}
        </div>

        <div className="field">
          <label>Gender *</label>
          <div className="radio-group">
            {['Male', 'Female', 'Other'].map((option) => (
              <label key={option} className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value={option}
                  checked={formData.gender === option}
                  onChange={handleChange}
                />
                {option}
              </label>
            ))}
          </div>
          {touched.gender && errors.gender && (
            <span className="error-msg">{errors.gender}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="ctrl-marks">Marks (0–100) *</label>
          <input
            id="ctrl-marks"
            name="marks"
            type="number"
            min="0"
            max="100"
            className={getInputClass('marks')}
            placeholder="e.g., 87"
            value={formData.marks}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.marks && errors.marks && (
            <span className="error-msg">{errors.marks}</span>
          )}
        </div>

        <div className="btn-row">
          <button type="submit" className="btn btn-primary">
            Register Student
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            Reset Form
          </button>
        </div>

        {submitMessage && (
          <div className="alert alert-success">{submitMessage}</div>
        )}
      </form>

      <div className="live-preview">
        <strong>Live React State Snapshot:</strong>
        <pre>{JSON.stringify(formData, null, 2)}</pre>
      </div>
    </section>
  );
}

export default ControlledStudentForm;
