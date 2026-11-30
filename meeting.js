// =====================================================================
//  EDIT THIS FILE EACH MONTH
//  Everything about the meeting is here. The page, the calendar event,
//  the countdown and the saved results all read from it.
//
//  After editing, run:  npm run update-preview
//  (updates the Telegram link preview), then commit and push.
// =====================================================================

export const MEETING = {
  // Meeting date. Results are saved under this name, so a new id = a fresh start.
  id: '2026-12-06',

  // Start and end, Phnom Penh time (keep the +07:00)
  start: '2026-12-06T08:00:00+07:00',
  end: '2026-12-06T11:00:00+07:00',

  // Text on the letter
  letter: {
    envelope: 'ប្រជុំខែធ្នូ',
    heading: 'ការប្រជុំប្រចាំខែធ្នូ ឆ្នាំ២០២៦',
    subject: 'ការអញ្ជើញចូលរួមប្រជុំប្រចាំខែធ្នូ ឆ្នាំ២០២៦',
    intro: 'តបតាមកម្មវត្ថុខាងលើ ក្រុមតំណាងនិស្សិតអាហារូបករណ៍ RUPP សូមជូនដំណឹងដល់ប្អូនៗ និងបងៗនិស្សិតទាំងអស់ ឱ្យបានជ្រាបថា នឹងមានការប្រជុំប្រចាំខែធ្នូ ឆ្នាំ២០២៦ ដែលនឹងប្រព្រឹត្តទៅដូចខាងក្រោម៖',
    date: 'ថ្ងៃអាទិត្យ ទី៦ ខែធ្នូ ឆ្នាំ២០២៦',
    time: 'ម៉ោង ៨:០០ ដល់ ១១:០០ ព្រឹក',
    place: 'RUPP',
    attendees: 'និស្សិតអាហារូបករណ៍ CDCO នៅ RUPP ឆ្នាំទី១–៤',
    facilitators: 'ទុន សុភ័ក្ខ និង ម៉ុន វណ្ណសាន្ត',
    agenda: [
      'និយាយអំពីសមិទ្ធផល បញ្ហាប្រឈម/ដំណោះស្រាយ សំណូមពរ និងផែនការខែបន្ទាប់',
      'ការជ្រើសរើសអនុប្រធានថ្មី'
    ],
    signed: 'ភ្នំពេញ ថ្ងៃទី៣០ ខែវិច្ឆិកា ឆ្នាំ២០២៦'
  },

  // Calendar event (Google, Outlook, iPhone)
  calendar: {
    title: 'ប្រជុំប្រចាំខែធ្នូ ២០២៦ - RUPP Scholars',
    location: 'RUPP',
    description: 'របៀបវារៈ៖\n១. សមិទ្ធផល បញ្ហាប្រឈម/ដំណោះស្រាយ សំណូមពរ និងផែនការខែបន្ទាប់\n២. ការជ្រើសរើសអនុប្រធានថ្មី\n\nសូមមកដល់មុនម៉ោង ១០ នាទី។',
    reminderMinutes: 60
  },

  // Link preview in Telegram / Facebook, and the share button
  preview: {
    title: 'ប្រជុំប្រចាំខែធ្នូ ២០២៦ · RUPP Scholar Team',
    description: 'លិខិតជូនដំណឹងពី Child\'s Dream Cambodia · ថ្ងៃអាទិត្យ ទី៦ ធ្នូ ម៉ោង ៨–១១ ព្រឹក នៅ RUPP',
    // lines on the preview picture (assets/og-image.png)
    image: {
      title: 'ប្រជុំប្រចាំខែធ្នូ ២០២៦',
      date: 'ថ្ងៃអាទិត្យ ទី៦ ខែធ្នូ ឆ្នាំ២០២៦',
      time: 'ម៉ោង ៨:០០ – ១១:០០ ព្រឹក',
      place: 'សាកលវិទ្យាល័យភូមិន្ទភ្នំពេញ (RUPP)'
    }
  },

  timezone: 'Asia/Phnom_Penh',
  site: 'https://rupp-monthly-meeting.vercel.app/'
};
