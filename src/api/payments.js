import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useCheckout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ courseId, method }) => api.post('/payments/checkout', { courseId, method }),
    onSuccess: (_, { courseId }) => {
      ;['myEnrollments', 'myPayments', 'upcomingSessions', 'savedCourses', 'courses'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      qc.invalidateQueries({ queryKey: ['course', courseId] })
    },
  })
}

export function useMyPayments() {
  return useQuery({ queryKey: ['myPayments'], queryFn: () => api.get('/payments/mine') })
}

export function useSavedCourses(enabled = true) {
  return useQuery({ queryKey: ['savedCourses'], queryFn: () => api.get('/users/me/saved'), enabled })
}

export function useToggleSaved() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ courseId, saved }) => (saved ? api.delete(`/users/me/saved/${courseId}`) : api.post(`/users/me/saved/${courseId}`)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['savedCourses'] }),
  })
}

// Saved-course state for course grids. Only students can save; others get no toggle.
export function useSaveToggle(user) {
  const isStudent = user?.role === 'student'
  const { data } = useSavedCourses(isStudent)
  const toggle = useToggleSaved()
  const savedIds = new Set((data?.data || []).map((c) => c._id))
  return {
    isSaved: (id) => savedIds.has(id),
    onToggleSave: isStudent ? (courseId, saved) => toggle.mutate({ courseId, saved }) : undefined,
  }
}
