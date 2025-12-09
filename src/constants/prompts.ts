export const ielts_certificate_fields_prompts = `
Task Description:
"Use OCR and NLP to read values from the image. Extract the following fields from the IELTS certificate and ensure accuracy:

- Family Name
- First Name
- Candidate ID
- Listening
- Reading
- Writing
- Speaking
- Overall Band Score
- Test Report Form Number
- Exam Date

The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

Example Response Format:
{
  "familiy_name": "Doe",
  "first_name": "John",
  "candidate_id": "AD320270",
  "listening": "7.0",
  "reading": "6.5",
  "writing": "6.0",
  "speaking": "6.5",
  "overall": "6.5",
  "test_report_form_number": "24UZ001575TAGB004A",
  "exam_date": "2024-10-10"
}

`

export const passport_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the passport image. Extract the following fields and ensure accuracy, respond in json object:

  - Surname name
  - Given name
  - Father's Name (Otasining ismi)
  - Date of Birth (DATE OF BIRTH)
  - Gender
  - Passport Number (PASSPORT No)
  - Nationality (NATIONALITY)

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "surname": "Yuldoshov",
    "first_name": "Orif",
    "gender": "male"
    "fathers_name": "Ramazon Ugli",
    "date_of_birth": "11.06.2000",
    "passport_number": "FA3267675",
    "nationality": "Uzbekistan"
  }

`
export const id_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the ID card image. Extract the following fields and ensure accuracy:

  - Surname
  - Given names
  - Patronymic
  - Date of Birth
  - ID Card Number

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "surname": "Doe",
    "given_names": "John",
    "patronymic": "Michael",
    "date_of_birth": "01 01 1990",
    "id_card_number": "ID123456789"
  }

`

export const diploma_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the diploma image. Extract the following fields and ensure accuracy:

  - University Name
  - Degree Number (e.g., B00******)
  - Major (Field of Study)
  - Graduation Date (e.g., June 14, 2024)
  - GPA (if available)

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "university_name": "ANDIJAN STATE INSTITUTE OF FOREIGN LANGUAGES",
    "degree_number": "B00502195",
    "major": "Foreign Language and Literature (English)",
    "graduation_date": "June 14, 2024",
    "gpa": "3.85"
  }
`

export const foreign_passport_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the foreign passport image. Extract the following fields and ensure accuracy:

  - SURNAME
  - GIVEN NAMES
  - FATHER'S NAME
  - NATIONALITY
  - PASSPORT No
  - DATE OF BIRTH (09.11.2002)
  - SEX
  - DATE OF ISSUE (Berilgan sanasi) (09.11.2002)
  - DATE OF EXPIRY (09.11.2002)

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
   {
    "surname": "Yuldoshov",
    "first_name": "Orif",
    "fathers_name": "Ramazon Ugli",
    "date_of_birth": "11.06.2000",
    "passport_number": "FA3267675",
    "nationality": "Uzbekistan",
    "date_of_issue": "11.06.2023",
    "date_of_expiration": "12.12.2030"
  }
`

export const topik_certificate_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the TOPIK certificate image. Extract the following fields and ensure accuracy:

  - Test Date
  - Valid Until
  - Registration number
  - Total Score
  - Level

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "test_date": "April 15, 2024",
    "valid_until": "April 14, 2026",
    "registration_number": "123456789",
    "total_score": "230",
    "level": "TOPIK II"
  }
`

export const lyceum_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the Lyceum certificate image. Extract the following fields and ensure accuracy:

  - Document Number
  - Full Name
  - Registration Number

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "document_number": "LYC-2024-12345",
    "full_name": "John Doe",
    "registration_number": "987654321"
  }
`

export const atestat_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the atestat document image. Extract the following fields and ensure accuracy:

  - UM number
  - Berilgan sana
  - Maktab nomi
  - GPA (o'rtacha bahosi)

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "um_number": "UM-2024-123",
    "given_date": "2024-06-15",
    "school_name": "Toshkent Shahar 12-Maktab",
    "gpa": "4.5"
  }
`

export const shahodatnoma_fields_prompt = `
  Task Description:
  "Use OCR and NLP to read values from the shahodatnoma document image. Extract the following fields and ensure accuracy:

  - Ta'lim tashkiloti
  - o'rtacha baho (GPA)
  - Berilgan sana

  The response should only contain these fields as key-value pairs, formatted as JSON. If any field is not available, omit it from the response."

  Example Response Format:
  {
    "talim_tashkiloti": "Toshkent Davlat Universiteti",
    "gpa": "4.2",
    "berilgan_sana": "2024-06-15"
  }
`
