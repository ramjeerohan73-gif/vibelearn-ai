import { motion } from 'framer-motion'
import { ROLE_CARDS } from '../../data/roleCards'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { RoleCard } from './RoleCard'

export function GatewayScreen() {
  const { selectRoleAndAuth } = useOnboarding()
  const gatewayRoles = ROLE_CARDS.filter(
    (card) => card.id === 'student' || card.id === 'teacher'
  )

  return (
    <StepShell
      title="Welcome to VibeLearn AI"
      titleEmoji="AI"
      subtitle="Choose a workspace to continue"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6"
      >
        {gatewayRoles.map((card, index) => (
          <RoleCard
            key={card.id}
            card={{
              ...card,
              title: card.id === 'student' ? 'Continue as Student' : 'Continue as Teacher',
            }}
            index={index}
            onSelect={() => selectRoleAndAuth(card.id)}
          />
        ))}
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mt-6 flex justify-center"
      >
        <button
          type="button"
          className="avatar-entry-button"
          onClick={() => {
            window.history.pushState({}, '', '/avatar/select')
            window.dispatchEvent(new PopStateEvent('popstate'))
          }}
        >
          Start Learning Now
        </button>
      </motion.div>
    </StepShell>
  )
}
