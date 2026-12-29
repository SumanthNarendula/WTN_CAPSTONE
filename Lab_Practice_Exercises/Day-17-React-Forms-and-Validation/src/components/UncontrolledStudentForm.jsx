import { useRef, useState } from 'react';

function UncontrolledStudentForm({ onAddStudent }) {
  const nameRef = useRef(null);
  const rollRef = useRef(null);
  const emailRef = useRef(null);
  const deptRef = useRef(null);
  const marksRef = useRef(null);
  const formRef = useRef(null);

  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    const name = nameRef.current.value.trim();
    const rollNumber = rollRef.current.value.trim().toUpperCase();
    const email = emailRef.current.value.trim();
    const department = deptRef.current.value;
    const marksRaw = marksRef.current.value;
    const genderInput = formRef.current.querySelector(
      'input[name="unctrl-gender"]:checked'
    );
    const gender = genderInput ? genderInput.value : '';

    if (!name || !rollNumber || !email || !department || !gender || marksRaw === '') {
      setError('All fields are required (checked only on form submit via useRef).');
      return;
    }

    const marks = Number(marksRaw);
    if (Number.isNaN(marks) || marks < 0 || marks > 100) {
      setError('Marks must be between 0 and 100.');
      return;
    }

    const record = {
      id: Date.now(),
      name,
      rollNumber,
      email,
      department,
      gender,
      marks,
      source: 'Uncontrolled (useRef)',
    };

    setError('');
    setLastSubmitted(record);
    onAddStudent(record);
    formRef.current.reset();
    nameRef.current.focus();
  }

  function handleFocusName() {
    nameRef.current?.focus();
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Quick Entry Form</h2>
        <span className="tag tag-uncontrolled">Uncontrolled (useRef)</span>
      </div>

      <p className="render-note">
        Values live in the DOM instead of React state. Typing causes{' '}
        <strong>zero re-renders</strong>; values are read directly via{' '}
        <code>ref.current.value</code> only when submitted.
      </p>

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="unctrl-name">Full Name *</label>
          <input
            id="unctrl-name"
            ref={nameRef}
            type="text"
            className="input"
            placeholder="e.g., Priya Reddy"
          />
        </div>

        <div className="field">
          <label htmlFor="unctrl-roll">Roll Number *</label>
          <input
            id="unctrl-roll"
            ref={rollRef}
            type="text"
            className="input"
            placeholder="e.g., 22ECE114"
          />
        </div>

        <div className="field">
          <label htmlFor="unctrl-email">Email Address *</label>
          <input
            id="unctrl-email"
            ref={emailRef}
            type="email"
            className="input"
            placeholder="e.g., priya@college.edu"
          />
        </div>

        <div className="field">
          <label htmlFor="unctrl-dept">Department *</label>
          <select id="unctrl-dept" ref={deptRef} className="select" defaultValue="">
            <option value="">-- Select Department --</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="IT">IT</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
          </select>
        </div>

        <div className="field">
          <label>Gender *</label>
          <div className="radio-group">
            {['Male', 'Female', 'Other'].map((option) => (
              <label key={option} className="radio-label">
                <input
                  type="radio"
                  name="unctrl-gender"
                  value={option}
                  defaultChecked={option === 'Female'}
                />
                {option}
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="unctrl-marks">Marks (0–100) *</label>
          <input
            id="unctrl-marks"
            ref={marksRef}
            type="number"
            min="0"
            max="100"
            className="input"
            placeholder="e.g., 84"
          />
        </div>

        <div className="btn-row">
          <button type="submit" className="btn btn-teal">
            Read Refs &amp; Submit
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleFocusName}
          >
            Focus Name Input
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
      </form>

      <div className="live-preview">
        <strong>Last Submitted Payload (read on submit only):</strong>
        <pre>
          {lastSubmitted
            ? JSON.stringify(lastSubmitted, null, 2)
            : '// Submit the form to inspect DOM ref values'}
        </pre>
      </div>
    </section>
  );
}

export default UncontrolledStudentForm;
