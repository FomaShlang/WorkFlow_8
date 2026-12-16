import type { Priority, SupportRequest } from '~/types'
export function useRequests() {
 async function create(data: { title:string; description:string; priority:Priority; customerId?:string }) {
  return $fetch<SupportRequest>('/api/requests',{method:'POST',body:data})
 }
 return {create}
}
