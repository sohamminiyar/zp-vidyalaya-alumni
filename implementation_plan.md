
# Shala Alumni – Alumni Directory
## Implementation Blueprint & Technical Source of Truth

**Project type:** Responsive Alumni Directory Website  
**Primary objective:** Digitize school alumni information and provide a simple, searchable platform to discover alumni, their professional journeys, achievements and school memories.

---

# 1. Project Overview

Build a responsive web application that showcases the school's alumni information.

The initial data will come from an existing PDF exported from Google Forms. Later, the school will provide CSV/Excel exports, which should be supported through the same data-import architecture.

The website will have two primary interfaces:

1. **Public Alumni Directory:** Browse, search, filter and view alumni profiles.
2. **Admin Dashboard:** Import alumni data, manage profiles, review records and manage photographs.

### Core principles

- Simple and minimalistic UI.
- Mobile-first and responsive.
- Marathi and English language support.
- No unnecessary animations or complicated UI.
- Automated data ingestion wherever technically possible.
- No manual image downloading/uploading.
- Reliable data validation and duplicate prevention.
- Privacy-conscious display of personal information.
- Easy maintenance and future extensibility.

### Out of scope for the initial MVP

Do not implement these unless explicitly requested later:

- Alumni social networking.
- Chat or messaging.
- Job posting and recruitment.
- Payment functionality.
- Complex analytics dashboards.
- AI chatbot.
- Public user registration.
- Unnecessary microservices.

---

# 2. Technology Stack

Use the following technology stack throughout the project.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js + Vite | Web application |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS | UI styling |
| Components | shadcn/ui | Consistent UI components |
| Icons | Lucide React | Icons |
| Routing | React Router | Application navigation |
| Server state | TanStack Query | API fetching and caching |
| Database | Supabase PostgreSQL | Structured data |
| Backend services | Supabase | Database APIs and authentication |
| Authentication | Supabase Auth | Admin login |
| Image storage | Supabase Storage | Alumni photographs |
| Initial importer | Python 3.12+ | PDF processing |
| PDF extraction | PyMuPDF + pdfplumber | PDF extraction |
| OCR fallback | Tesseract (Marathi + English) | Scanned/unclear text |
| Excel processing | pandas + openpyxl | CSV/Excel ingestion |
| Drive integration | Google Drive API | Image downloading |
| Deployment | Vercel / Cloudflare Pages | Frontend hosting |
| Version control | GitHub | Source control |

### Architectural decision

Do not introduce a separate Node.js backend initially.

The React frontend can communicate with Supabase using its official JavaScript SDK.

The Python importer will run separately as a CLI-based data processing utility. It will communicate with Google Drive and Supabase using server-side credentials.

If future requirements justify a hosted import service, it can be introduced without changing the frontend architecture.

---

# 3. System Architecture

The application should have three independent but connected parts.

### A. Frontend

Responsibilities:

- Display alumni directory.
- Search and filter records.
- Display individual profiles.
- Admin authentication.
- Admin profile management.
- Import status and reports.

### B. Database and storage

Supabase will provide:

- PostgreSQL database.
- Admin authentication.
- Profile photo storage.
- Row Level Security.
- Database APIs.

### C. Data importer

A Python application responsible for:

- Reading PDFs.
- Reading Excel and CSV files.
- Extracting and normalizing information.
- Extracting Google Drive IDs.
- Downloading photographs.
- Uploading photographs to Supabase Storage.
- Inserting or updating database records.
- Generating import reports.

### Architecture diagram

```text
                  DATA SOURCES
                       |
             +---------+---------+
             |                   |
          PDF File           CSV / Excel
             |                   |
             v                   v
       PDF Parser          Excel Parser
             |                   |
             +---------+---------+
                       |
                       v
              NORMALIZATION LAYER
                       |
              VALIDATION ENGINE
                       |
              DUPLICATE CHECKER
                       |
                       v
              GOOGLE DRIVE API
                       |
                Download Photos
                       |
                       v
               SUPABASE STORAGE
                       |
                 Photo Paths
                       |
                       v
               SUPABASE DATABASE
                       |
              +--------+--------+
              |                 |
              v                 v
         PUBLIC UI          ADMIN UI
         React.js           React.js
```

Important: Both PDF and Excel parsers must produce the same standardized internal data structure. The downstream processing logic must not depend on the original source format.

---

# 4. Database Design

Use PostgreSQL with Supabase.

The initial implementation should use three main tables:

1. `alumni`
2. `import_jobs`
3. `import_row_issues`

Avoid unnecessary database normalization for the first version.

## 4.1 Alumni table

This is the primary table containing all alumni information.

| Column | Data type | Description |
|---|---|---|
| id | UUID | Primary key |
| full_name | TEXT | Alumni full name |
| passing_year | INTEGER | Year of passing |
| classmates | TEXT | Friends/classmates |
| occupation | TEXT | Current occupation |
| organization | TEXT | Organization, if available |
| location | TEXT | Current location |
| qualification | TEXT | Educational qualification |
| achievements | TEXT | Achievements and milestones |
| school_memories | TEXT | Memories of school |
| phone | TEXT | Contact number |
| photo_path | TEXT | Supabase Storage object path |
| source_type | TEXT | PDF / CSV / EXCEL / MANUAL |
| source_identifier | TEXT | Original response identifier |
| raw_data | JSONB | Original extracted field values |
| verification_status | TEXT | PENDING / VERIFIED / NEEDS_REVIEW |
| photo_status | TEXT | NOT_PROVIDED / PENDING / UPLOADED / FAILED |
| is_published | BOOLEAN | Public visibility |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last update |

### Additional rules

- `id` should use UUID generation.
- `full_name` is required.
- `passing_year` should be nullable if unavailable.
- `phone` must be TEXT, never INTEGER.
- Phone numbers should retain their original digits and be normalized cautiously.
- `photo_path` stores the Storage object path, not a hardcoded URL.
- `raw_data` must preserve original source values for auditing.
- Do not automatically translate Marathi text.
- Do not overwrite existing verified records with uncertain imported data.

### Suggested SQL

```sql
CREATE TABLE public.alumni (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name TEXT NOT NULL,
    passing_year INTEGER,

    classmates TEXT,
    occupation TEXT,
    organization TEXT,
    location TEXT,
    qualification TEXT,
    achievements TEXT,
    school_memories TEXT,

    phone TEXT,
    photo_path TEXT,

    source_type TEXT NOT NULL DEFAULT 'MANUAL',
    source_identifier TEXT,

    raw_data JSONB DEFAULT '{}'::jsonb,

    verification_status TEXT NOT NULL
        DEFAULT 'PENDING'
        CHECK (
            verification_status IN (
                'PENDING',
                'VERIFIED',
                'NEEDS_REVIEW'
            )
        ),

    photo_status TEXT NOT NULL
        DEFAULT 'NOT_PROVIDED'
        CHECK (
            photo_status IN (
                'NOT_PROVIDED',
                'PENDING',
                'UPLOADED',
                'FAILED'
            )
        ),

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT valid_passing_year
        CHECK (
            passing_year IS NULL
            OR passing_year BETWEEN 1900 AND 2100
        )
);

CREATE UNIQUE INDEX alumni_source_identifier_unique
ON public.alumni(source_type, source_identifier)
WHERE source_identifier IS NOT NULL;

CREATE INDEX alumni_passing_year_idx
ON public.alumni(passing_year);

CREATE INDEX alumni_location_idx
ON public.alumni(location);

CREATE INDEX alumni_name_idx
ON public.alumni(full_name);
```

Add an updated_at trigger to maintain modification timestamps.

## 4.2 Import jobs table

Track every import operation.

| Column | Type | Description |
|---|---|---|
| id | UUID | Import job ID |
| file_name | TEXT | Uploaded file name |
| source_type | TEXT | PDF / CSV / EXCEL |
| status | TEXT | PENDING / PROCESSING / COMPLETED / FAILED |
| total_records | INTEGER | Records identified |
| successful_records | INTEGER | Successfully imported |
| failed_records | INTEGER | Failed records |
| review_records | INTEGER | Records requiring review |
| started_at | TIMESTAMPTZ | Start time |
| completed_at | TIMESTAMPTZ | Completion time |
| summary | JSONB | Import summary |

This table will be useful when the admin eventually uploads new Excel files.

## 4.3 Import row issues table

Store errors and warnings separately.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| import_job_id | UUID | Reference to import job |
| row_identifier | TEXT | PDF row or spreadsheet row |
| alumni_id | UUID | Associated alumni record, nullable |
| issue_type | TEXT | ERROR / WARNING |
| field_name | TEXT | Affected field |
| message | TEXT | Explanation |
| raw_value | TEXT | Original value |
| created_at | TIMESTAMPTZ | Timestamp |

Use a foreign key from `import_job_id` to `import_jobs` and an optional foreign key from `alumni_id` to `alumni`.

---

# 5. Database Security and Privacy

This is important because the application contains personal information.

### Public users

Public visitors should only be able to see:

- Published alumni.
- Name.
- Passing year.
- Occupation.
- Organization, if approved.
- Location.
- Qualification.
- Achievements.
- School memories, if approved.
- Approved profile photograph.

Phone numbers should not be publicly visible by default.

### Administrators

Authenticated administrators can:

- View all alumni.
- View contact information.
- Add and edit records.
- Delete records.
- Manage photographs.
- Import data.
- Publish/unpublish profiles.

### Implementation

Create a restricted public database view called `alumni_directory`.

It should expose only approved fields and only published records.

Do not give anonymous users unrestricted SELECT access to the main alumni table.

Use Supabase RLS policies and ensure that the public view does not expose the phone column.

Never expose:

- Supabase service-role key.
- Google service-account private key.
- Importer credentials.
- Administrative secrets.

The service-role key must only be used in the Python importer or another trusted backend environment.

---

# 6. Google Drive Image Migration

This is a mandatory part of the initial importer.

The current PDF contains Google Drive image URLs. Later, CSV/Excel will provide the same information in a structured column.

The image processing module must work independently of the source parser.

## 6.1 Google Drive integration

Use the official Google Drive API.

Supported input examples:

```text
https://drive.google.com/open?id=FILE_ID

https://drive.google.com/file/d/FILE_ID/view

https://drive.google.com/uc?id=FILE_ID
```

Extract the file ID using robust URL parsing.

Do not assume all URLs follow one format.

## 6.2 Authentication

Preferred approach:

- Google Cloud project.
- Enable Google Drive API.
- Configure a service account.
- Share the source folder with the service account as a viewer.

If the photographs are stored in an individual Google account or cannot be shared with the service account, support OAuth authorization through the account that has access to the images.

Do not assume service accounts can access arbitrary personal Google Drive files.

## 6.3 Download workflow

For every alumni record:

1. Read the Drive URL.
2. Extract the file ID.
3. Retrieve metadata using Drive API.
4. Check file accessibility.
5. Validate file type and size.
6. Download the image.
7. Verify that it is a valid image.
8. Normalize orientation and optionally resize/compress.
9. Upload to Supabase Storage.
10. Save the Storage path in PostgreSQL.

Use Pillow for image validation and processing.

Suggested constraints:

- Accept JPEG, PNG and WebP.
- Reject HTML, executable files and invalid image content.
- Set a configurable maximum image size, initially 10 MB.
- Resize oversized images while preserving aspect ratio.
- Generate unique filenames based on alumni UUID.
- Avoid storing images in the local project directory permanently.

## 6.4 Supabase Storage

Create bucket:

```text
alumni-photos
```

Suggested storage structure:

```text
alumni-photos/
    alumni/
        UUID-1/
            profile.webp
        UUID-2/
            profile.webp
        UUID-3/
            profile.webp
```

For the initial public directory, only approved photographs should be available publicly.

Use a public bucket for explicitly approved photographs if simple public rendering is required. Otherwise use private storage and signed URLs.

Do not expose an unapproved photograph just because the original Drive link is accessible.

## 6.5 Error handling

If an image cannot be downloaded:

- Continue processing the other records.
- Mark `photo_status = FAILED`.
- Store the reason in `import_row_issues`.
- Keep the alumni record.
- Display a default avatar on the website.

The importer must never fail the entire job because one photograph is inaccessible.

## 6.6 Image migration idempotency

Before downloading an image, check whether the corresponding alumni photograph has already been successfully uploaded.

Avoid repeated uploads when importing the same file multiple times.

---

# 7. Data Importer Architecture

The Python importer should be a separate module.

### Folder structure

```text
data-importer/
│
├── sources/
│   ├── pdf_parser.py
│   ├── csv_parser.py
│   └── excel_parser.py
│
├── processors/
│   ├── normalizer.py
│   ├── validator.py
│   ├── duplicate_checker.py
│   └── confidence_checker.py
│
├── integrations/
│   ├── google_drive.py
│   └── supabase_storage.py
│
├── database/
│   └── alumni_repository.py
│
├── reports/
│   └── import_report.py
│
├── models/
│   └── alumni.py
│
├── config.py
├── importer.py
├── requirements.txt
└── README.md
```

## 7.1 Standardized data model

All parsers must return the following structure:

```python
{
    "full_name": None,
    "passing_year": None,
    "classmates": None,
    "occupation": None,
    "organization": None,
    "location": None,
    "qualification": None,
    "achievements": None,
    "school_memories": None,
    "phone": None,
    "photo_drive_url": None,

    "source_type": "PDF",
    "source_identifier": None,

    "raw_data": {},
    "extraction_confidence": None,
    "requires_review": False,
    "validation_errors": []
}
```

The model can be implemented using Pydantic.

## 7.2 PDF parser

For the current PDF:

- Use PyMuPDF for text extraction.
- Use pdfplumber for table/layout extraction where useful.
- Inspect page dimensions and text coordinates.
- Use OCR only when normal extraction is insufficient.
- Support Marathi and English.
- Preserve original text.
- Identify Google Drive URLs independently.
- Map fields using the form's column layout.

Important: The current PDF has wide columns and some overlapping or misaligned text. Do not assume that simple line-by-line extraction will correctly identify all fields.

If a field cannot be confidently mapped, mark it for review.

Do not fabricate missing information.

## 7.3 CSV/Excel parser

Build the module now, but validate it when the original spreadsheet arrives.

Requirements:

- Support CSV.
- Support XLSX.
- Support UTF-8 and common Marathi-compatible encodings.
- Handle empty cells.
- Handle multiline responses.
- Support configurable column mapping.
- Identify Google Drive URLs.
- Preserve original values in `raw_data`.
- Detect duplicate records.
- Generate validation reports.

The parser should support column aliases because the Google Forms column headings may change.

## 7.4 Normalization

Apply only safe transformations:

- Trim leading/trailing whitespace.
- Remove unnecessary repeated whitespace.
- Normalize empty strings to NULL.
- Normalize passing year into an integer when unambiguous.
- Clean phone-number formatting without inventing missing digits.
- Preserve original Marathi and English text.

Do not:

- Translate names.
- Rewrite achievements.
- Automatically correct personal names.
- Infer occupation from educational qualifications.
- Guess passing years.
- Discard original responses.

## 7.5 Duplicate detection

Do not use phone number as the sole unique identifier.

Use the following signals:

1. Source response identifier.
2. Exact matching name + passing year.
3. Similar name + same passing year.
4. Matching phone number as an additional signal.

If a potential duplicate is identified, mark it for review rather than automatically deleting or merging records.

## 7.6 Import execution

Support these modes:

```bash
python importer.py --source pdf --file input.pdf --dry-run

python importer.py --source pdf --file input.pdf

python importer.py --source excel --file input.xlsx --dry-run

python importer.py --source csv --file input.csv
```

Dry-run must:

- Parse records.
- Validate fields.
- Check duplicate candidates.
- Verify image links where possible.
- Generate a report.
- Avoid database changes and Storage uploads.

Normal import must:

- Create an import job.
- Process records.
- Download and upload images.
- Insert/update eligible records.
- Record issues.
- Generate a final report.

Use batching, retries with exponential backoff, timeouts and safe transaction boundaries.

## 7.7 Import report

Generate an XLSX report containing:

- Row identifier.
- Full name.
- Passing year.
- Data validation status.
- Photo download status.
- Database insertion status.
- Issues.
- Recommended manual action.

Example:

| Alumni | Data | Photo | Result |
|---|---|---|---|
| Alumni A | Success | Success | Imported |
| Alumni B | Success | Failed | Partial |
| Alumni C | Review | Not provided | Review |
| Alumni D | Failed | Not processed | Failed |

---

# 8. Frontend Application Structure

Use React + Vite + TypeScript.

Suggested folder structure:

```text
frontend/
│
├── public/
│   ├── logo.svg
│   └── default-avatar.png
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── alumni/
│   │   ├── search/
│   │   ├── filters/
│   │   ├── common/
│   │   └── ui/
│   │
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Directory.tsx
│   │   ├── AlumniProfile.tsx
│   │   ├── AdminLogin.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AlumniManagement.tsx
│   │   ├── AlumniForm.tsx
│   │   └── ImportManagement.tsx
│   │
│   ├── services/
│   │   ├── supabase.ts
│   │   ├── alumni.service.ts
│   │   └── admin.service.ts
│   │
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   ├── routes/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
│
├── .env.example
├── package.json
└── README.md
```

---

# 9. Functional Requirements

## 9.1 Public homepage

The homepage should be simple and welcoming.

Include:

- School name/logo.
- Alumni meet heading.
- Short welcome message.
- Total published alumni count.
- Search bar.
- Explore Alumni button.
- A few featured alumni profiles, if desired.
- Footer.

Avoid excessive sections and unnecessary animations.

## 9.2 Alumni directory

This is the most important page.

### Features

**Search:**

- Search by alumni name.
- Support English and Marathi input.
- Search by occupation where practical.
- Debounce search input.

**Filters:**

- Passing year/batch.
- Occupation.
- Location.

**Sorting:**

- Name A–Z.
- Passing year.
- Newest additions, if useful.

**Display:**

- Responsive profile card grid.
- Profile photograph.
- Full name.
- Passing year.
- Occupation.
- Location.
- View Profile action.

Use pagination or controlled incremental loading rather than loading the entire database unnecessarily.

Search should not depend solely on English transliteration. Preserve and support the original Devanagari names.

## 9.3 Individual alumni profile

Each profile should have:

- Profile photograph.
- Full name.
- Passing year.
- Current occupation.
- Organization, when available.
- Current location.
- Educational qualifications.
- Achievements.
- School memories.

Phone number should be hidden by default.

Only introduce a contact option if the alumnus has explicitly consented to the intended disclosure.

Provide a simple back-to-directory navigation.

If a field is empty, do not display an empty section or placeholder text.

## 9.4 Admin dashboard

The admin dashboard should have a simple sidebar or compact navigation.

Sections:

1. Overview.
2. Alumni Management.
3. Add Alumni.
4. Import Data.
5. Import History.
6. Review Required.
7. Settings.

### Overview

Display:

- Total alumni.
- Published alumni.
- Pending verification.
- Records requiring review.
- Failed photo uploads.
- Recent imports.

### Alumni management

Admin can:

- View all records.
- Search alumni.
- Filter by batch.
- Edit information.
- Delete records.
- Upload/change profile photograph.
- Verify records.
- Publish/unpublish records.

### Import management

For future imports:

- Upload CSV, XLSX or PDF.
- Select source type.
- Preview records.
- Run dry-run validation.
- Confirm import.
- View progress and results.
- Download import report.

Do not allow an import to publish every profile automatically.

Imported records should default to unpublished until verified or explicitly approved by the administrator.

---

# 10. UI/UX Design System

## 10.1 Design direction

The website should feel like a modern, elegant school alumni directory.

Design characteristics:

- Minimalistic.
- Clean.
- Warm and welcoming.
- Professional.
- Easy to navigate.
- Comfortable to read.
- Consistent spacing.
- Subtle visual hierarchy.

Avoid:

- Excessive gradients.
- Glassmorphism.
- Heavy shadows.
- Excessive rounded cards.
- Large decorative illustrations.
- Unnecessary animations.
- Crowded information layouts.
- Too many different colors.

The primary focus should remain on alumni photographs, names and professional information.

## 10.2 Theme

**Theme name: Warm Heritage**

Use a warm off-white background with deep navy typography and a muted teal accent.

This creates a professional yet welcoming school-community atmosphere.

### Color palette

| Purpose | Color | Hex |
|---|---|---|
| Primary | Deep Navy | `#23364D` |
| Secondary | Muted Teal | `#477C78` |
| Main background | Warm Ivory | `#F8F7F3` |
| Card background | White | `#FFFFFF` |
| Main text | Charcoal | `#252B32` |
| Secondary text | Slate Grey | `#737B84` |
| Border | Soft Grey | `#E6E7E3` |
| Accent | Muted Gold | `#C39A58` |
| Success | Green | `#36856B` |
| Error | Muted Red | `#C45B57` |

### CSS variables

```css
:root {
  --color-primary: #23364D;
  --color-secondary: #477C78;
  --color-background: #F8F7F3;
  --color-surface: #FFFFFF;

  --color-text: #252B32;
  --color-muted: #737B84;
  --color-border: #E6E7E3;

  --color-accent: #C39A58;
  --color-success: #36856B;
  --color-error: #C45B57;

  --radius-card: 12px;
  --radius-input: 8px;
  --radius-button: 8px;
}
```

Use these as the design-system defaults. Do not introduce random colors on individual pages.

## 10.3 Typography

Use:

- English: Inter.
- Marathi/Devanagari: Noto Sans Devanagari.

Typography hierarchy:

| Element | Suggested size |
|---|---|
| Main heading | 32–36px |
| Section heading | 22–26px |
| Card name | 17–19px |
| Body | 14–16px |
| Secondary information | 13–14px |
| Small labels | 12px |

Ensure Marathi characters render correctly on desktop and mobile.

Use comfortable line heights, especially for long Marathi memories and achievements.

## 10.4 Homepage design

Suggested layout:

```text
------------------------------------------------
LOGO / SCHOOL NAME                 ABOUT  ALUMNI
------------------------------------------------

          Celebrating Our Alumni

       One School. Countless Memories.
       A community connected through time.

             [ Explore Alumni ]

------------------------------------------------

               Our Alumni
           150+ Alumni Connected

           [ Search Alumni... ]

------------------------------------------------

             Featured Alumni

        [ Card ] [ Card ] [ Card ]

------------------------------------------------

             Explore by Batch

        1980s   1990s   2000s   2010s

------------------------------------------------

FOOTER
School Name | Alumni Community
------------------------------------------------
```

Do not hardcode alumni counts. Fetch them from the database.

The headline and featured sections can be adjusted after the school name and branding are finalized.

## 10.5 Directory page design

Suggested desktop layout:

```text
------------------------------------------------
LOGO / SCHOOL NAME
------------------------------------------------

Explore Our Alumni

Find your classmates and reconnect.

[ Search by name or profession........ ]

[ Batch v ] [ Occupation v ] [ Location v ]

Showing 30 alumni

------------------------------------------------
[ PHOTO ]  [ PHOTO ]  [ PHOTO ]
Name       Name       Name
1995       1999       2005
Occupation Occupation Occupation
Location   Location   Location
[ View ]   [ View ]   [ View ]

------------------------------------------------
             Pagination
------------------------------------------------
```

### Alumni card design

- White background.
- Thin soft-grey border.
- 12px border radius.
- Subtle shadow only on hover.
- Consistent photo dimensions.
- Profile name as the most prominent text.
- Passing year as a small secondary label.
- Occupation and location below.
- Small View Profile action.

Photographs should use a consistent aspect ratio, preferably 4:5 or square.

Use `object-fit: cover` and a neutral default avatar when photos are unavailable.

## 10.6 Profile page design

Use a clean profile layout.

Desktop:

- Photograph on the left.
- Name and primary information on the right.
- Detailed information below.
- Achievements and memories in separate sections.

Mobile:

- Photograph first.
- Name and batch.
- Basic details.
- Additional information.

Avoid presenting every field inside a separate card. Group related information logically.

## 10.7 Admin UI design

Reuse the same color palette and components.

Keep it functional rather than decorative.

Use:

- Compact sidebar.
- Clear page titles.
- Tables for alumni management.
- Simple forms.
- Status badges.
- Confirmation dialogs for destructive actions.
- Clear success/error messages.

---

# 11. Application Routes

Use React Router.

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Homepage |
| `/alumni` | Public | Alumni directory |
| `/alumni/:id` | Public | Alumni profile |
| `/admin/login` | Public | Admin login |
| `/admin` | Admin | Dashboard |
| `/admin/alumni` | Admin | Manage alumni |
| `/admin/alumni/new` | Admin | Add alumni |
| `/admin/alumni/:id/edit` | Admin | Edit alumni |
| `/admin/imports` | Admin | Import management |
| `/admin/imports/:id` | Admin | Import details |

Protect admin routes using Supabase Auth and server-side/database authorization policies.

Do not rely only on frontend route guards.

---

# 12. Important Technical Requirements

### Performance

- Use lazy loading for profile photographs.
- Use responsive image dimensions.
- Paginate directory results.
- Add database indexes for common filters.
- Avoid unnecessary API requests.
- Use TanStack Query caching.
- Keep bundle size reasonable.

### Accessibility

- Proper image alt text.
- Keyboard-accessible navigation.
- Visible focus states.
- Sufficient contrast.
- Labels for form controls.
- Responsive text sizes.

### Error handling

- Graceful handling of missing photographs.
- Empty search results state.
- Database error messages.
- Loading skeletons.
- Retry actions where appropriate.
- Confirmation before deletion.

### Data integrity

- Do not silently discard imported data.
- Do not invent missing fields.
- Preserve original values.
- Log all import issues.
- Prevent duplicate imports.
- Keep verified records protected from accidental overwrites.

---

# 13. Development Phases

Development must happen in the following sequence.

## Phase 1: Project setup and database

Tasks:

1. Initialize React + Vite + TypeScript.
2. Configure Tailwind CSS.
3. Install shadcn/ui and Lucide React.
4. Configure React Router.
5. Configure Supabase client.
6. Create database tables.
7. Create indexes and triggers.
8. Configure RLS.
9. Create public alumni view.
10. Create Storage bucket.
11. Configure admin authentication.

**Deliverable:** Running frontend connected to Supabase.

## Phase 2: PDF importer

Tasks:

1. Create Python importer structure.
2. Implement PDF text extraction.
3. Inspect page layouts and coordinates.
4. Implement OCR fallback.
5. Extract form responses.
6. Map response fields.
7. Extract Drive URLs.
8. Normalize records.
9. Validate records.
10. Generate dry-run report.

**Deliverable:** Structured JSON/Excel output containing extracted alumni information and validation issues.

Do not proceed directly to publishing. Review extraction quality first.

## Phase 3: Google Drive image migration

Tasks:

1. Configure Google Cloud credentials.
2. Configure Drive API.
3. Extract file IDs.
4. Retrieve image metadata.
5. Download images.
6. Validate image content.
7. Resize/compress images.
8. Upload to Supabase Storage.
9. Store photo paths.
10. Generate failure reports.

**Deliverable:** Automated image migration.

## Phase 4: Database import

Tasks:

1. Implement repository layer.
2. Implement duplicate checking.
3. Create import job tracking.
4. Insert validated records.
5. Record warnings and errors.
6. Implement idempotent re-import.
7. Generate XLSX reports.
8. Test failed imports and recovery.

**Deliverable:** Current PDF data imported into PostgreSQL.

## Phase 5: Public website

Tasks:

1. Build homepage.
2. Build directory page.
3. Build search.
4. Implement batch filters.
5. Implement occupation/location filters.
6. Build alumni cards.
7. Build profile detail pages.
8. Add responsive navigation.
9. Implement loading and empty states.

**Deliverable:** Functional public alumni directory.

## Phase 6: Admin dashboard

Tasks:

1. Admin login.
2. Dashboard overview.
3. Alumni management table.
4. Add/edit/delete profiles.
5. Photo management.
6. Verification workflow.
7. Publish/unpublish functionality.
8. Import history.
9. Import reports.

**Deliverable:** Functional admin interface.

## Phase 7: Future CSV/Excel integration

Tasks:

1. Implement CSV parser.
2. Implement XLSX parser.
3. Configure column mapping.
4. Support Marathi and English values.
5. Test with actual Google Forms exports.
6. Validate duplicate detection.
7. Validate image migration.
8. Test repeated imports.

**Deliverable:** Reusable structured-data import pipeline.

## Phase 8: Testing and deployment

Tasks:

1. Test all routes.
2. Test admin authorization.
3. Test public data access restrictions.
4. Test Marathi rendering.
5. Test image loading.
6. Test mobile responsiveness.
7. Test import recovery.
8. Test duplicate records.
9. Configure production environment variables.
10. Deploy frontend.
11. Configure production Supabase.
12. Configure custom domain, if available.

**Deliverable:** Production-ready alumni directory.

---

# 14. Testing Requirements

The following scenarios must be tested before deployment.

| Scenario | Expected result |
|---|---|
| Marathi alumni name | Correctly displayed |
| English alumni name | Correctly displayed |
| Mixed-language occupation | Preserved |
| Missing photo | Default avatar displayed |
| Invalid Drive link | Record retained, photo marked failed |
| Duplicate import | No duplicate record created |
| Missing phone | Record can still be imported |
| Missing passing year | Record flagged for review |
| Unpublished profile | Not publicly accessible |
| Unverified record | Not automatically published |
| Admin login failure | Access denied |
| Public phone access | Not exposed |
| Mobile screen | Responsive layout |
| Empty search | Appropriate empty state |

---

# 15. Environment Configuration

Create `.env.example` files.

### Frontend

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Only public Supabase configuration belongs in the frontend.

### Python importer

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

GOOGLE_SERVICE_ACCOUNT_FILE=
GOOGLE_DRIVE_FOLDER_ID=

SUPABASE_STORAGE_BUCKET=alumni-photos
MAX_IMAGE_SIZE_MB=10
```

Never commit actual credentials or service-account JSON files to GitHub.

---

# 16. Acceptance Criteria

The project will be considered complete when:

### Data

- Current PDF responses can be extracted.
- Marathi and English values are preserved.
- Uncertain fields are flagged.
- Google Drive photos are automatically migrated when accessible.
- All imported records are stored in PostgreSQL.
- Import failures are logged.
- Duplicate imports are prevented.

### Website

- Homepage works.
- Directory displays published alumni.
- Search and filters work.
- Profile pages work.
- Missing photographs have fallbacks.
- Mobile layout works.
- Marathi typography renders correctly.

### Admin

- Admin authentication works.
- Admin can manage alumni.
- Admin can approve profiles.
- Admin can manage photographs.
- Import history and reports are available.
- Private contact information is protected.

### Future readiness

- CSV parser is implemented.
- Excel parser is implemented.
- Both parsers use the same normalized data model.
- Future imports do not require frontend or database redesign.

---

# 17. Instructions for the AI IDE Coding Agent

These instructions should take priority over implementation preferences or assumptions made by the coding agent.

1. Follow this blueprint as the project's source of truth.
2. Do not change the selected technology stack without a clear technical reason and explicit approval.
3. Do not introduce unnecessary backend frameworks, microservices or additional databases.
4. Keep frontend components reusable and maintainable.
5. Keep the Python importer independent from the React application.
6. Implement one phase at a time.
7. Do not generate the entire application in a single step.
8. Complete and test each phase before moving to the next.
9. Do not use mock data as a substitute for actual imported data in production.
10. Use realistic mock data only during UI development.
11. Never fabricate missing alumni information.
12. Preserve original Marathi and English responses.
13. Keep all secrets outside source control.
14. Never expose privileged database credentials in frontend code.
15. Implement database RLS and privacy restrictions from the beginning.
16. Do not automatically publish imported records.
17. Make data imports repeatable and safe.
18. Provide meaningful logs and error messages.
19. Maintain documentation for database migrations and importer commands.
20. Avoid adding features not mentioned in this blueprint without approval.

### Development workflow

For every phase:

1. Explain the implementation approach.
2. Identify the files to be created or modified.
3. Implement the phase.
4. Run relevant tests.
5. Fix errors.
6. Update documentation.
7. Summarize completed work.
8. Identify remaining issues.
9. Wait for approval before proceeding to the next major phase.

### Final deliverables

The repository must contain:

- Complete React frontend.
- Supabase database migration scripts.
- RLS policies.
- Python data importer.
- Google Drive integration.
- CSV/Excel parser.
- PDF extraction pipeline.
- Import reporting module.
- Environment configuration examples.
- Setup instructions.
- Deployment instructions.
- Testing documentation.

---

# 18. Final Product Vision

The final website should feel like a digital yearbook and alumni directory rather than a complicated corporate application.

A visitor should be able to:

1. Open the website.
2. Search for an old classmate.
3. Filter alumni by passing year.
4. See their photograph and current profession.
5. Open their profile.
6. Read about their professional journey and school memories.

An administrator should be able to maintain the entire directory without technical knowledge of databases or Python.

**The most important success criterion is usability:** A school alumnus, regardless of technical knowledge or age, should be able to open the website and find someone without needing instructions.

**Keep the application simple, the information accurate, and the experience welcoming.**