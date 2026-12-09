import { useEffect, useRef, useState } from 'react'
import { Button, StatusBanner } from '@/components/ui'
import { usePushNotifications } from '@/hooks/usePushNotifications'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import { ProfileDetails } from './ProfileDetails'
import { PlanSection } from './PlanSection'
import { HealthSummarySection } from './HealthSummarySection'
import { ProfilePageSkeleton } from './ProfileControls'
import {
  CalendarSettings,
  CompletionCard,
  NotificationSettings,
  UsageSettings,
  UserSummaryCard,
} from './ProfileOverview'
import {
  CLOSED_PROFILE_SECTIONS,
  EMPTY_PROFILE_FORM,
  type ProfileForm,
  type ProfileSectionKey,
  type Usage,
  type UserProfile,
} from './profile.types'
import {
  calculateProfileCompletion,
  profileToForm,
  profileUpdatePayload,
} from './profile.utils'

export function ProfilePage() {
  const { user, logout } = useAuthStore()
  const { pushState, requestPermissionAndRegister } = usePushNotifications()
  const [form, setForm] = useState<ProfileForm>(EMPTY_PROFILE_FORM)
  const [personId, setPersonId] = useState<string | undefined>()
  const [snapshot, setSnapshot] = useState<ProfileForm | null>(null)
  const [usage, setUsage] = useState<Usage | null>(null)
  const [openSections, setOpenSections] = useState(CLOSED_PROFILE_SECTIONS)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSendingVerification, setIsSendingVerification] = useState(false)
  const [isVerificationCooldown, setIsVerificationCooldown] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    api.get<UserProfile>('/api/v1/users/profile')
      .then(profile => {
        setPersonId(profile.person?.personId)
        setForm(profileToForm(profile))
        if (!profile.profile?.timezone) {
          const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
          void api.patch('/api/v1/users/profile', { timezone }).catch(() => undefined)
        }
      })
      .catch(() => setError('Could not load your profile. Please refresh.'))
      .finally(() => setIsLoadingProfile(false))

    void api.get<Usage>('/api/v1/usage').then(setUsage).catch(() => undefined)

  }, [])

  useEffect(() => () => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current)
  }, [])

  const toggleSection = (section: ProfileSectionKey) => {
    setOpenSections(previous => ({ ...previous, [section]: !previous[section] }))
  }

  const updateField = (field: keyof ProfileForm, value: string) => {
    setSuccess('')
    setError('')
    setForm(previous => ({ ...previous, [field]: value }))
  }

  const startEditing = () => {
    setSnapshot(form)
    setSuccess('')
    setError('')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    if (snapshot) setForm(snapshot)
    setSuccess('')
    setError('')
    setIsEditing(false)
  }

  const handleSave = async () => {
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      await api.patch('/api/v1/users/profile', profileUpdatePayload(form))
      setSuccess('Profile updated successfully')
      setIsEditing(false)
    } catch {
      setError('Could not update profile. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleResendVerification = async () => {
    setIsSendingVerification(true)
    setError('')
    setSuccess('')
    try {
      await api.post<null>('/api/v1/auth/resend-verification')
      setSuccess('Verification email sent successfully.')
      setIsVerificationCooldown(true)
      cooldownTimerRef.current = setTimeout(() => setIsVerificationCooldown(false), 60_000)
    } catch {
      setError('Could not send verification email.')
    } finally {
      setIsSendingVerification(false)
    }
  }

  if (isLoadingProfile) return <ProfilePageSkeleton />

  const completion = calculateProfileCompletion(form)

  return (
    <div style={{ padding: 'clamp(1rem, 4vw, 2rem)', maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--on-surface)' }}>Profile</h1>
      </div>

      <UserSummaryCard
        user={user}
        sendingVerification={isSendingVerification}
        verificationCooldown={isVerificationCooldown}
        onResendVerification={handleResendVerification}
      />
      <CompletionCard completion={completion} />
      <NotificationSettings
        open={openSections.notifications}
        pushState={pushState}
        onToggle={() => toggleSection('notifications')}
        onEnable={requestPermissionAndRegister}
      />
      <CalendarSettings
        open={openSections.calendar}
        onToggle={() => toggleSection('calendar')}
      />
      <PlanSection open={openSections.plan} onToggle={() => toggleSection('plan')} />
      <HealthSummarySection open={openSections.report} onToggle={() => toggleSection('report')} personId={personId} personName={`${form.firstName} ${form.lastName}`.trim() || undefined} />
      <UsageSettings usage={usage} open={openSections.usage} onToggle={() => toggleSection('usage')} />

      <ProfileDetails
        editing={isEditing}
        form={form}
        openSections={openSections}
        onChange={updateField}
        onToggleMedical={() => toggleSection('medical')}
        onToggleLifestyle={() => toggleSection('lifestyle')}
      />

      {success ? <div className="animate-fade-up"><StatusBanner type="success" message={success} /></div> : null}
      {error ? <div className="animate-fade-up"><StatusBanner type="error" message={error} /></div> : null}

      {isEditing ? (
        <>
          <div className="animate-fade-up">
            <Button type="button" variant="primary" onClick={handleSave} disabled={isSaving} style={{ width: '100%' }} icon={isSaving ? 'hourglass_top' : 'save'}>
              {isSaving ? 'Saving…' : 'Save profile'}
            </Button>
          </div>
          <div className="animate-fade-up">
            <Button type="button" variant="secondary" onClick={cancelEditing} disabled={isSaving} style={{ width: '100%' }} icon="close">Cancel</Button>
          </div>
        </>
      ) : (
        <div className="animate-fade-up">
          <Button type="button" variant="primary" onClick={startEditing} style={{ width: '100%' }} icon="edit">Edit profile</Button>
        </div>
      )}

      <div className="animate-fade-up">
        <Button variant="danger" onClick={logout} style={{ width: '100%' }} icon="logout">Sign out</Button>
      </div>
      <nav aria-label="Policies and account deletion" style={{ borderTop: '1px solid var(--outline-variant)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.25rem 1.25rem', fontSize: '0.875rem' }}>
        <a style={{ paddingBlock: '0.65rem', color: 'var(--primary)' }} href="https://joinvitals.loamlyntech.com/privacy">Privacy policy</a>
        <a style={{ paddingBlock: '0.65rem', color: 'var(--primary)' }} href="https://joinvitals.loamlyntech.com/terms">Terms of use</a>
        <a style={{ paddingBlock: '0.65rem', color: 'var(--primary)' }} href="/delete-account">Request account deletion</a>
      </nav>
    </div>
  )
}

