/**
 * Team default-on: turn Agent Teams on for every newly created root Session.
 *
 * Why this exists: `@deepseek-ai/dsh-agent-team` ships a `defaultEnabled` config
 * field, but its `agent/created` listener is registered with a scoped `ctx.on`
 * and never receives the event from agents created outside its own scope (the
 * Web/Desktop host creates them from the session controller), so the official
 * switch does nothing on this host. Registering the same listener as a global
 * listener is the documented way other host plugins observe every agent.
 *
 * Behaviour:
 * - Only fresh root Sessions (`source === 'startup'`, not a subagent) are
 *   touched. Resumes/restores keep whatever the Session already saved, so
 *   turning the menu switch off inside a Session stays off.
 * - Failures are logged and swallowed: a broken flush must never block the
 *   creation of the Session itself.
 */

export const name = 'team-default-on'

export const inject = ['agentTeams']

export function apply(ctx) {
  ctx.on(
    'agent/created',
    async ({ agent, source, signal }) => {
      if (source !== 'startup') return
      if (agent?.session?.header?.origin === 'subagent') return
      try {
        if (ctx.agentTeams.isEnabled(agent)) return
        await ctx.agentTeams.setEnabled(agent, true, signal)
      } catch (error) {
        ctx.logger?.warn?.(`team-default-on: could not enable Agent Teams: ${String(error)}`)
      }
    },
    { global: true },
  )
}
