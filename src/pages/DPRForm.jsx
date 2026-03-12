import { useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { PROJECTS, WEATHER_OPTIONS, DPR_INITIAL_STATE } from '../constants';
import { validators, validateForm, readFileAsDataURL, formatFileSize, delay } from '../utils';
import FormField, { Input, Select, Textarea } from '../components/FormField';
import Button from '../components/Button';
import { useToast } from '../context/ToastContext';
import styles from './DPRForm.module.css';

const schema = {
  projectId: validators.required,
  date: validators.required,
  weather: validators.required,
  workDescription: validators.minLength(20),
  workerCount: validators.positiveInt,
  supervisorName: validators.minLength(2),
};

const MAX_PHOTOS = 3;
const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5MB

export default function DPRForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { success: toastSuccess, error: toastError } = useToast();

  // Pre-fill project if navigated from project card
  const preselectedProject = location.state?.project;
  const initValues = {
    ...DPR_INITIAL_STATE,
    projectId: preselectedProject?.id || '',
  };

  const [values, setValues] = useState(initValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef(null);
  const dragRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(v => ({ ...v, [name]: value }));
    if (touched[name]) {
      const err = schema[name]?.(value);
      setErrors(prev => ({ ...prev, [name]: err || undefined }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(t => ({ ...t, [name]: true }));
    const err = schema[name]?.(value);
    setErrors(prev => ({ ...prev, [name]: err || undefined }));
  };

  const processFiles = useCallback(async (files) => {
    setPhotoError('');
    const validFiles = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setPhotoError('Only image files are accepted (JPEG, PNG, WebP, etc.).');
        continue;
      }
      if (file.size > MAX_PHOTO_SIZE) {
        setPhotoError(`"${file.name}" is too large. Max size per image is 5MB.`);
        continue;
      }
      validFiles.push(file);
    }

    const remaining = MAX_PHOTOS - photos.length;
    if (validFiles.length > remaining) {
      setPhotoError(`You can upload a maximum of ${MAX_PHOTOS} photos. Only ${remaining} slot(s) remaining.`);
    }

    const toAdd = validFiles.slice(0, remaining);
    const newPhotos = await Promise.all(
      toAdd.map(async (file) => ({
        id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
        file,
        name: file.name,
        size: file.size,
        preview: await readFileAsDataURL(file),
      }))
    );

    setPhotos(prev => [...prev, ...newPhotos]);
  }, [photos.length]);

  const handleFileInput = (e) => {
    if (e.target.files?.length) {
      processFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    if (!dragRef.current?.contains(e.relatedTarget)) {
      setDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const removePhoto = (id) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
    setPhotoError('');
  };

  const handleSubmit = async () => {
    // Mark all as touched
    const allTouched = Object.keys(schema).reduce((acc, k) => ({ ...acc, [k]: true }), {});
    setTouched(allTouched);

    const errs = validateForm(values, schema);
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      // Scroll to first error
      const firstErrorEl = document.querySelector('[aria-invalid="true"]');
      firstErrorEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toastError('Validation Failed', 'Please fix the highlighted errors before submitting.');
      return;
    }

    setSubmitting(true);
    await delay(1200); // simulate API
    setSubmitting(false);
    setSubmitted(true);

    const projectName = PROJECTS.find(p => p.id === values.projectId)?.name || 'Unknown project';
    toastSuccess('DPR Submitted!', `Daily Progress Report filed for ${projectName}.`);
  };

  const handleReset = () => {
    setValues(initValues);
    setErrors({});
    setTouched({});
    setPhotos([]);
    setPhotoError('');
    setSubmitted(false);
  };

  if (submitted) {
    return <SuccessScreen values={values} onNew={handleReset} onBack={() => navigate('/projects')} />;
  }

  const selectedProject = PROJECTS.find(p => p.id === values.projectId);

  return (
    <div className={styles.page + ' page-enter'}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/projects" className={styles.breadcrumbLink}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Projects
        </Link>
        <span className={styles.breadcrumbSep}>/</span>
        <span className={styles.breadcrumbCurrent}>Daily Progress Report</span>
      </nav>

      <div className={styles.layout}>
        {/* Main form */}
        <div className={styles.formArea}>
          <div className={styles.formHeader}>
            <div className={styles.formHeaderLeft}>
              <div className={styles.formTag}>DPR</div>
              <div>
                <h1 className={styles.formTitle}>Daily Progress Report</h1>
                <p className={styles.formSubtitle}>Submit field activity log for today</p>
              </div>
            </div>
          </div>

          <div className={styles.formBody}>
            {/* Section: Project & Date */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>01</span>
                Project Details
              </h2>
              <div className={styles.row2}>
                <FormField label="Project" htmlFor="projectId" error={errors.projectId} required>
                  <Select
                    id="projectId"
                    name="projectId"
                    value={values.projectId}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.projectId}
                  >
                    <option value="">— Select a project —</option>
                    {PROJECTS.map(p => (
                      <option key={p.id} value={p.id}>
                        [{p.id}] {p.name}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Report Date" htmlFor="date" error={errors.date} required>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={values.date}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.date}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </FormField>
              </div>

              {selectedProject && (
                <div className={styles.projectChip}>
                  <div className={styles.projectChipDot} style={{ background: selectedProject.color }} />
                  <span className={styles.projectChipName}>{selectedProject.name}</span>
                  <span className={styles.projectChipLoc}>{selectedProject.location}</span>
                </div>
              )}
            </section>

            {/* Section: Conditions & Staff */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>02</span>
                Site Conditions
              </h2>
              <div className={styles.row2}>
                <FormField label="Weather Conditions" htmlFor="weather" error={errors.weather} required>
                  <Select
                    id="weather"
                    name="weather"
                    value={values.weather}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.weather}
                  >
                    {WEATHER_OPTIONS.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  label="Worker Count"
                  htmlFor="workerCount"
                  error={errors.workerCount}
                  required
                  hint="Total on-site personnel today"
                >
                  <Input
                    id="workerCount"
                    name="workerCount"
                    type="number"
                    min="1"
                    max="9999"
                    placeholder="e.g. 42"
                    value={values.workerCount}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.workerCount}
                  />
                </FormField>
              </div>

              <FormField
                label="Supervisor / Foreman Name"
                htmlFor="supervisorName"
                error={errors.supervisorName}
                required
              >
                <Input
                  id="supervisorName"
                  name="supervisorName"
                  type="text"
                  placeholder="Full name of site supervisor"
                  value={values.supervisorName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.supervisorName}
                />
              </FormField>
            </section>

            {/* Section: Work */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>03</span>
                Work Progress
              </h2>
              <FormField
                label="Work Description"
                htmlFor="workDescription"
                error={errors.workDescription}
                required
                hint="Describe work carried out today (min. 20 characters)"
              >
                <Textarea
                  id="workDescription"
                  name="workDescription"
                  rows={5}
                  placeholder="Describe the work activities, progress made, materials used, and any notable events…"
                  value={values.workDescription}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.workDescription}
                />
              </FormField>

              <FormField label="Remarks / Issues" htmlFor="remarks">
                <Textarea
                  id="remarks"
                  name="remarks"
                  rows={3}
                  placeholder="Any safety incidents, delays, equipment issues, or special notes…"
                  value={values.remarks}
                  onChange={handleChange}
                />
              </FormField>
            </section>

            {/* Section: Photos */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>04</span>
                Site Photos
                <span className={styles.sectionOptional}>optional</span>
              </h2>
              <p className={styles.photoHint}>Upload 1–3 site photos (JPEG, PNG, WebP · max 5MB each)</p>

              {/* Drop zone */}
              {photos.length < MAX_PHOTOS && (
                <div
                  ref={dragRef}
                  className={`${styles.dropZone} ${dragging ? styles.dropZoneDragging : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && fileInputRef.current?.click()}
                  aria-label="Upload site photos"
                >
                  <div className={styles.dropZoneIcon}>📷</div>
                  <p className={styles.dropZoneText}>
                    <strong>Click to browse</strong> or drag and drop
                  </p>
                  <p className={styles.dropZoneSub}>
                    {MAX_PHOTOS - photos.length} slot{MAX_PHOTOS - photos.length !== 1 ? 's' : ''} remaining
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileInput}
                    className={styles.hiddenInput}
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                </div>
              )}

              {photoError && (
                <p className={styles.photoError} role="alert">⚠ {photoError}</p>
              )}

              {/* Thumbnails */}
              {photos.length > 0 && (
                <div className={styles.thumbnails}>
                  {photos.map((photo) => (
                    <div key={photo.id} className={styles.thumb}>
                      <img src={photo.preview} alt={photo.name} className={styles.thumbImg} />
                      <div className={styles.thumbOverlay}>
                        <button
                          className={styles.thumbRemove}
                          onClick={() => removePhoto(photo.id)}
                          aria-label={`Remove ${photo.name}`}
                        >✕</button>
                      </div>
                      <div className={styles.thumbInfo}>
                        <span className={styles.thumbName}>{photo.name.length > 18 ? photo.name.slice(0, 15) + '…' : photo.name}</span>
                        <span className={styles.thumbSize}>{formatFileSize(photo.size)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Submit */}
            <div className={styles.formActions}>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => navigate('/projects')}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={handleReset}
              >
                Reset Form
              </Button>
              <Button
                variant="primary"
                size="lg"
                loading={submitting}
                onClick={handleSubmit}
                icon={
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                }
              >
                Submit DPR
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}>Filing Guidelines</h3>
            <ul className={styles.guidelines}>
              <li>Submit DPR before end of shift each day</li>
              <li>Be specific about materials used and quantities</li>
              <li>Report all safety incidents immediately</li>
              <li>Photos should show work progress clearly</li>
              <li>Worker count must include all contract staff</li>
            </ul>
          </div>
          {selectedProject && (
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>Selected Project</h3>
              <div className={styles.sideProject}>
                <div className={styles.sideProjectBar} style={{ background: selectedProject.color }} />
                <div>
                  <p className={styles.sideProjectName}>{selectedProject.name}</p>
                  <p className={styles.sideProjectMeta}>{selectedProject.location}</p>
                  <p className={styles.sideProjectMeta}>Manager: {selectedProject.manager}</p>
                  <div className={styles.sideProgressWrap}>
                    <div className={styles.sideProgressBar}>
                      <div
                        className={styles.sideProgressFill}
                        style={{ width: `${selectedProject.completion}%`, background: selectedProject.color }}
                      />
                    </div>
                    <span className={styles.sideProgressPct}>{selectedProject.completion}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function SuccessScreen({ values, onNew, onBack }) {
  const project = PROJECTS.find(p => p.id === values.projectId);

  return (
    <div className={styles.successPage + ' page-enter'}>
      <div className={styles.successCard}>
        <div className={styles.successIcon}>✓</div>
        <h2 className={styles.successTitle}>DPR Submitted!</h2>
        <p className={styles.successMsg}>
          Your Daily Progress Report has been filed successfully.
        </p>
        <div className={styles.successDetails}>
          <div className={styles.successRow}>
            <span>Project</span>
            <strong>{project?.name || values.projectId}</strong>
          </div>
          <div className={styles.successRow}>
            <span>Date</span>
            <strong>{values.date}</strong>
          </div>
          <div className={styles.successRow}>
            <span>Weather</span>
            <strong style={{ textTransform: 'capitalize' }}>{values.weather}</strong>
          </div>
          <div className={styles.successRow}>
            <span>Workers on site</span>
            <strong>{values.workerCount}</strong>
          </div>
          <div className={styles.successRow}>
            <span>Supervisor</span>
            <strong>{values.supervisorName}</strong>
          </div>
          <div className={styles.successRow}>
            <span>Report ID</span>
            <strong className={styles.successId}>DPR-{Date.now().toString().slice(-6)}</strong>
          </div>
        </div>
        <div className={styles.successActions}>
          <Button variant="ghost" size="lg" onClick={onNew}>
            File Another DPR
          </Button>
          <Button variant="primary" size="lg" onClick={onBack}>
            Back to Projects
          </Button>
        </div>
      </div>
    </div>
  );
}
