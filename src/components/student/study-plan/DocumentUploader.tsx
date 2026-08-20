import { motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { FileText, Upload, Loader2 } from '../../ui/icons'
import { useStudentDashboard } from '../../../hooks/useStudentDashboard'

export function DocumentUploader() {
  const { uploadedDocs, addUploadedDoc, createStudyPlanFromDocs, refreshStudyPlans } = useStudentDashboard()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [content, setContent] = useState<string[]>([])
  const [contentType, setContentType] = useState<'topics' | 'questions'>('topics')
  const [showContentInput, setShowContentInput] = useState(false)
  const [contentText, setContentText] = useState('')
  const [documentType, setDocumentType] = useState<string>('')

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit')
        e.target.value = ''
        return
      }

      // Validate file type
      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
      const allowedExtensions = ['.pdf', '.docx', '.txt']
      const isValidType = allowedTypes.includes(file.type) || allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
      
      if (!isValidType) {
        alert('Invalid file type. Only PDF, DOCX, and TXT files are allowed')
        e.target.value = ''
        return
      }

      setIsGenerating(true)
      try {
        const formData = new FormData()
        formData.append('file', file)

        const API_BASE = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api'
        const response = await fetch(`${API_BASE}/study-plans/process-document`, {
          method: 'POST',
          body: formData
        })

        if (!response.ok) {
          throw new Error('Failed to process document')
        }

        const data = await response.json()
        if (data.success) {
          console.log('[DOCUMENT UPLOADER] Document processed:', data.data)
          
          // Detect content type based on document processing result
          if (data.data.questions && data.data.questions.length > 0) {
            setContent(data.data.questions)
            setContentType('questions')
            setDocumentType(data.data.documentType || 'question_paper')
            setShowContentInput(true)
            addUploadedDoc(file.name)
          } else if (data.data.topics && data.data.topics.length > 0) {
            setContent(data.data.topics)
            setContentType('topics')
            setDocumentType(data.data.documentType || 'notes')
            setShowContentInput(true)
            addUploadedDoc(file.name)
          } else {
            // Fallback to manual input
            setShowContentInput(true)
            addUploadedDoc(file.name)
          }
        } else if (data.error === 'NON_EDUCATIONAL_CONTENT') {
          // Handle non-educational content rejection
          console.log('[DOCUMENT UPLOADER] Non-educational content detected:', data.message)
          alert(data.message || 'This document does not appear to contain educational content. Please upload syllabi, question papers, textbooks, or study notes.')
          e.target.value = ''
          return
        }
      } catch (error) {
        console.error('Failed to process document:', error)
        alert('Failed to process document. Please try again or enter content manually.')
        setShowContentInput(true)
        addUploadedDoc(file.name)
      } finally {
        setIsGenerating(false)
      }
    }
    e.target.value = ''
  }

  const handleAddContent = () => {
    const contentLines = contentText.split('\n').filter(t => t.trim())
    if (contentLines.length > 0) {
      setContent(prev => [...prev, ...contentLines])
      setContentText('')
    }
  }

  const handleGeneratePlan = async () => {
    console.log('[STUDY PLAN DEBUG] Generate button clicked')
    console.log('[STUDY PLAN DEBUG] Content type:', contentType)
    console.log('[STUDY PLAN DEBUG] Content:', content)
    console.log('[STUDY PLAN DEBUG] Content count:', content.length)
    
    if (content.length === 0) return
    
    setIsGenerating(true)
    try {
      console.log('[STUDY PLAN DEBUG] Calling createStudyPlanFromDocs')
      await createStudyPlanFromDocs(content, contentType)
      console.log('[STUDY PLAN DEBUG] createStudyPlanFromDocs completed')
      console.log('[STUDY PLAN DEBUG] Calling refreshStudyPlans')
      await refreshStudyPlans()
      console.log('[STUDY PLAN DEBUG] refreshStudyPlans completed')
      setShowContentInput(false)
      setContent([])
      setContentType('topics')
      setDocumentType('')
    } catch (error) {
      console.error('[STUDY PLAN DEBUG] Failed to generate study plan:', error)
      console.error('[STUDY PLAN DEBUG] Error message:', error instanceof Error ? error.message : String(error))
      console.error('[STUDY PLAN DEBUG] Error stack:', error instanceof Error ? error.stack : 'No stack trace')
      console.error('[STUDY PLAN DEBUG] Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
      alert('Failed to generate study plan. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section className="glass-panel rounded-2xl p-6">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
        <Upload className="h-5 w-5 text-blue-500" />
        Upload Study Documents
      </h3>
      
      {!showContentInput ? (
        <>
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200/80 bg-blue-50/50 px-6 py-10 transition-colors hover:border-blue-400 hover:bg-blue-50"
          >
            <Upload className="h-8 w-8 text-blue-500" />
            <span className="font-semibold text-slate-700">
              Drop syllabus, notes, question papers, or PDFs here
            </span>
            <span className="text-xs text-slate-500">AI will detect document type and build your timeline</span>
          </motion.button>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleFile}
          />
          
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setShowContentInput(true)}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Or enter content manually →
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {documentType && (
            <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">
              <strong>Detected:</strong> {documentType === 'question_paper' ? 'Question Paper' : documentType === 'notes' ? 'Notes' : documentType === 'textbook' ? 'Textbook' : 'Mixed Document'}
            </div>
          )}
          
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {contentType === 'questions' ? 'Enter your questions (one per line)' : 'Enter your topics (one per line)'}
            </label>
            <textarea
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder={contentType === 'questions' 
                ? 'Q1: What is the formula for acceleration?\nQ2: Explain Newton\'s first law\nQ3: Calculate the force...'
                : 'Algebra Factorization\nNewton Laws Numericals\nChemical Bonding\nPhotosynthesis'}
              className="w-full rounded-xl border border-slate-200 bg-white/80 p-3 text-sm text-slate-700 focus:border-blue-400 focus:outline-none"
              rows={6}
            />
            <button
              type="button"
              onClick={handleAddContent}
              className="mt-2 rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-200"
            >
              Add {contentType === 'questions' ? 'Questions' : 'Topics'} ({content.length})
            </button>
          </div>

          {content.length > 0 && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {contentType === 'questions' ? 'Questions to study' : 'Topics to study'} ({content.length}):
              </label>
              <div className="max-h-40 overflow-y-auto rounded-lg bg-white/80 p-3">
                {content.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 py-1 text-sm text-slate-700">
                    <span className="text-blue-500 mt-0.5">{i + 1}.</span>
                    <span className="line-clamp-2">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Duration will be auto-calculated: {Math.ceil(content.length / 3)} days (3 {contentType === 'questions' ? 'questions' : 'topics'} per day)
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGeneratePlan}
              disabled={isGenerating || content.length === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 px-4 py-3 text-sm font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating AI Plan...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Make a Study Plan
                </>
              )}
            </motion.button>
            
            <button
              type="button"
              onClick={() => {
                setShowContentInput(false)
                setContent([])
                setContentText('')
                setContentType('topics')
                setDocumentType('')
              }}
              className="rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {uploadedDocs.length > 0 && !showContentInput && (
        <ul className="mt-4 space-y-2">
          {uploadedDocs.map((name, i) => (
            <motion.li
              key={`${name}-${i}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2 text-sm text-slate-700"
            >
              <FileText className="h-4 w-4 text-violet-500" />
              {name}
            </motion.li>
          ))}
        </ul>
      )}

      {isGenerating && (
        <div className="mt-4 rounded-lg bg-blue-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
            <div className="text-sm text-blue-700">
              <p className="font-semibold">Processing document...</p>
              <p className="text-xs text-blue-600">Extracting topics and generating your study plan</p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
