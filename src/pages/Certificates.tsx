
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  ArrowLeft,
  Upload,
  Trash2,
  Eye,
  CalendarDays,
  FileText,
  ShieldCheck
} from 'lucide-react'

import './Certificates.css'

import {
  deleteCertificate,
  getCertificateBlob,
  getCertificates,
  uploadCertificate,
  type Certificate
} from '../api/skillbridge'

function Certificates() {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [title, setTitle] = useState('')
  const [issuer, setIssuer] = useState('')
  const [date, setDate] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  // Load certificates from the backend
  const loadCertificates = async () => {
    try {
      setCertificates(await getCertificates())
      setMessage('')
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Could not load certificates.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCertificates()
  }, [])

  // Upload certificate
  const handleUpload = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!title.trim() || !issuer.trim() || !selectedFile) {
      setMessage(
        'Enter the certificate title and issuer, then select a file.'
      )
      return
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png'
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      setMessage('Please upload a PDF, JPG or PNG file.')
      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setMessage('File size must be 10 MB or less.')
      return
    }

    const form = new FormData()

    form.append('title', title.trim())
    form.append('issuer', issuer.trim())

    if (date) {
      form.append('issue_date', date)
    }

    form.append('file', selectedFile)

    setBusy(true)
    setMessage('')

    try {
      await uploadCertificate(form)

      setTitle('')
      setIssuer('')
      setDate('')
      setSelectedFile(null)

      const input = document.getElementById(
        'certificate-file'
      ) as HTMLInputElement | null

      if (input) {
        input.value = ''
      }

      setMessage(
        'Certificate uploaded successfully. It is awaiting college verification.'
      )

      window.dispatchEvent(
        new Event('skillbridge-certificates-updated')
      )

      await loadCertificates()
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Certificate upload failed.'
      )
    } finally {
      setBusy(false)
    }
  }

  // Delete certificate
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this certificate?'
    )

    if (!confirmed) return

    setMessage('')

    try {
      await deleteCertificate(id)

      window.dispatchEvent(
        new Event('skillbridge-certificates-updated')
      )

      await loadCertificates()

      setMessage('Certificate deleted successfully.')
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Could not delete certificate.'
      )
    }
  }

  // Preview certificate in a new browser tab
  const handlePreview = async (certificate: Certificate) => {
    // Open the tab immediately to avoid browser popup blocking.
    const previewWindow = window.open('about:blank', '_blank')

    if (!previewWindow) {
      setMessage(
        'Please allow pop-ups for SkillBridge to preview your certificate.'
      )
      return
    }

    previewWindow.document.title = 'Loading certificate...'
    previewWindow.document.body.innerHTML = `
      <div style="
        display:flex;
        align-items:center;
        justify-content:center;
        height:100vh;
        font-family:Arial,sans-serif;
        background:#111;
        color:white;
      ">
        Loading certificate...
      </div>
    `

    setMessage('')

    try {
      const blob = await getCertificateBlob(certificate.id)

      if (!blob || blob.size === 0) {
        throw new Error('The certificate file is empty or unavailable.')
      }

      const objectUrl = URL.createObjectURL(blob)

      // Navigate the already-opened tab to the certificate.
      previewWindow.location.href = objectUrl

      // Keep the object URL alive while the browser displays the file.
      // It will be released after a longer delay.
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl)
      }, 10 * 60 * 1000)

    } catch (err) {
      previewWindow.close()

      setMessage(
        err instanceof Error
          ? err.message
          : 'Could not open the requested certificate.'
      )
    }
  }

  return (
    <div className="certificates-page">

      {/* Page Header */}
      <header className="certificates-header">

        <Link
          to="/dashboard"
          className="certificates-back"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="certificates-heading">

          <div className="certificates-heading-icon">
            <Award size={28} />
          </div>

          <div>
            <h1>My Certificates</h1>
            <p>
              Store and manage your achievements and certifications.
            </p>
          </div>

        </div>
      </header>

      <main className="certificates-content">

        {/* Certificate Statistics */}
        <section className="certificates-stats">

          <div>
            <h2>{certificates.length}</h2>
            <p>Certificates Uploaded</p>
          </div>

          <div>
            <ShieldCheck size={22} />
            <p>
              {
                certificates.filter(
                  item => item.verification_status === 'approved'
                ).length
              } Verified
            </p>
          </div>

        </section>

        {/* Upload Certificate Section */}
        <section className="certificate-upload-section">

          <div className="certificate-section-heading">
            <h2>Upload a Certificate</h2>
            <p>
              Add your course certificates, training records, and more.
            </p>
          </div>

          <form
            onSubmit={handleUpload}
            className="certificate-form"
          >

            <div className="certificate-form-grid">

              <label>
                Certificate title

                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Enter certificate title"
                  required
                />
              </label>

              <label>
                Issuing organization

                <input
                  type="text"
                  value={issuer}
                  onChange={e => setIssuer(e.target.value)}
                  placeholder="Enter issuing organization"
                  required
                />
              </label>

              <label>
                Issue date

                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </label>

              <label className="certificate-file-label">
                <Upload size={18} />

                Choose PDF, JPG or PNG

                <input
                  id="certificate-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={e =>
                    setSelectedFile(e.target.files?.[0] || null)
                  }
                  required
                />
              </label>

            </div>

            {selectedFile && (
              <p className="certificate-selected-file">
                {selectedFile.name}
              </p>
            )}

            <button
              type="submit"
              className="certificate-upload-button"
              disabled={busy}
            >
              {busy ? 'Uploading...' : 'Upload Certificate'}
            </button>

            {message && (
              <p
                className="certificate-message"
                role="status"
              >
                {message}
              </p>
            )}

          </form>
        </section>

        {/* Certificate List */}
        <section className="certificate-list-section">

          <div className="certificate-section-heading">
            <h2>Your Certificates</h2>
            <p>
              Verification status is updated by your college.
            </p>
          </div>

          {loading ? (

            <div className="certificate-empty">
              Loading certificates...
            </div>

          ) : certificates.length === 0 ? (

            <div className="certificate-empty">
              <FileText size={40} />

              <h3>No certificates uploaded yet</h3>

              <p>
                Upload your first certificate to see it here.
              </p>
            </div>

          ) : (

            <div className="certificate-grid">

              {certificates.map(item => (

                <article
                  className="certificate-card"
                  key={item.id}
                >

                  <div className="certificate-card-top">

                    <div className="certificate-file-icon">
                      <FileText size={22} />
                    </div>

                    <button
                      type="button"
                      className="certificate-delete-button"
                      onClick={() => void handleDelete(item.id)}
                      title="Delete certificate"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                  <h3>{item.title}</h3>

                  <p className="certificate-issuer">
                    <strong>Issuer:</strong> {item.issuer}
                  </p>

                  {item.issue_date && (
                    <p className="certificate-date">
                      <CalendarDays size={15} />
                      {item.issue_date}
                    </p>
                  )}

                  <p className="certificate-filename">
                    {item.original_filename}
                  </p>

                  <p
                    className={`certificate-status ${item.verification_status}`}
                  >
                    Status: {item.verification_status}
                  </p>

                  {item.verification_note && (
                    <p>{item.verification_note}</p>
                  )}

                  <button
                    type="button"
                    className="certificate-preview-button"
                    onClick={() => void handlePreview(item)}
                  >
                    <Eye size={16} />
                    Preview
                  </button>

                </article>

              ))}

            </div>

          )}

        </section>

      </main>
    </div>
  )
}

export default Certificates
