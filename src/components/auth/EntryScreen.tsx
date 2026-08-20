import { StepShell } from '../layout/StepShell'
import { RoleSelectionCards } from '../RoleSelectionCards'

export function EntryScreen() {
  return (
    <StepShell maxWidth="xl" centerTitle={false}>
      <RoleSelectionCards />
    </StepShell>
  )
}
