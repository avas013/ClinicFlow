import { reactive } from 'vue'
import { assertBookableSlot } from '../shared/bookingAvailability.js'
import { isClinicWeekday } from '../../config/clinicDetails.js'

function weekday(offset, direction) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  const format = () => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  while (!isClinicWeekday(format())) d.setDate(d.getDate() + direction)
  return format()
}

// Only fictional, per-session data. No storage, network or live auth.
export function createPatientDemo() {
  const name = 'Demo Patient'
  let nextId = 4
  const demo = reactive({
    name,
    appointments: [
      { id: 1, patient: name, doctor: 'Dr. Smith', date: weekday(1,1), time: '10:00', reason: 'Consultation', status: 'Scheduled', confirmed: false },
      { id: 2, patient: name, doctor: 'Nurse Patel', date: weekday(8,1), time: '13:30', reason: 'Follow-up', status: 'Scheduled', confirmed: false },
      { id: 3, patient: name, doctor: 'Dr. Smith', date: weekday(-3,-1), time: '11:00', reason: 'Consultation', status: 'Completed', confirmed: true }
    ],
    notifications: [{ id: 1, message: 'Welcome to the ClinicFlow patient demo! Explore your appointments and try booking a sample visit.', created_at: new Date().toISOString(), read_at: null }],
    surveyIds: [],
    book(data) {
      assertBookableSlot(data, demo.appointments)
      const appointment = { ...data, id: nextId++, patient: name, status: 'Scheduled', confirmed: false }
      demo.appointments.push(appointment)
      demo.notifications.unshift({ id: 'booking-' + appointment.id, message: 'Your sample appointment has been booked.', created_at: new Date().toISOString(), read_at: null })
      return appointment
    },
    submitSurvey(data) {
      const id = Number(data.appointment_id)
      if (!demo.appointments.some(a => a.id === id && a.status === 'Completed') || demo.surveyIds.includes(id)) throw new Error('Survey not available.')
      demo.surveyIds.push(id)
    }
  })
  return demo
}
