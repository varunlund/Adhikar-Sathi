import { GovernmentScheme } from '../types';
import { ADDITIONAL_INDIA_SCHEMES } from './stateSchemesAndCoverage';

const CORE_GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'post-matric-sc-st-central',
    name: 'Post-Matric Scholarship for SC Students (Centrally Sponsored)',
    hindiName: 'अनुसूचित जाति के छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति',
    ministryOrDept: 'Ministry of Social Justice and Empowerment, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: '100% tuition fee reimbursement + annual academic allowance up to ₹13,500/year directly via DBT.',
    benefitAmount: 'Up to ₹13,500/year allowance + Course Tuition Fees',
    briefDescription: 'Financial assistance to Scheduled Caste students studying at post-matriculation or post-secondary stage (Classes 11, 12, Diploma, UG, PG, Professional Degrees) to enable completion of education.',
    detailedDescription: 'The Centrally Sponsored Post-Matric Scholarship Scheme for SC Students provides comprehensive financial assistance covering non-refundable mandatory fees charged by government/approved institutions and annual maintenance allowance. Disbursed directly through Direct Benefit Transfer (Aadhaar linked bank account).',
    rules: {
      minAge: 15,
      maxAge: 35,
      allowedCategories: ['SC'],
      maxFamilyIncome: 250000, // ₹2.5 Lakhs per annum
      allowedEducationLevels: ['11th_pass' as any, '12th_pass', 'diploma', 'undergraduate', 'postgraduate', 'phd', 'vocational'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card (linked to bank account for DBT)',
      'Valid Caste Certificate issued by competent authority (Tehsildar/SDM)',
      'Income Certificate (Annual family income <= ₹2,50,000)',
      'Previous year academic mark sheet / Passing certificate',
      'Current College/Institute Fee Receipt & Admission Letter',
      'Active Bank Account Passbook (seeded with NPCI)'
    ],
    applicationProcedure: [
      'Register on the National Scholarship Portal (NSP) at scholarships.gov.in using Aadhaar number and OTP.',
      'Generate One-Time Registration (OTR) and fill in student profile details.',
      'Select Post-Matric Scholarship for SC Students under the Ministry of Social Justice scheme section.',
      'Upload verified scanned copies of Caste Certificate, Income Certificate, and academic credentials.',
      'Submit online application and submit a printed copy with originals to your College Nodal Officer for Institute-level verification.',
      'Track DBT disbursal on the Public Financial Management System (PFMS).'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://socialjustice.gov.in/schemes/30',
    lastVerifiedDate: '2026-10-15',
    isActive: true,
    tags: ['scholarship', 'sc', 'higher_education', 'engineering', 'medical', 'degree', 'dbt']
  },
  {
    id: 'post-matric-obc-ebc',
    name: 'PM-YASASVI Post-Matric Scholarship for OBC, EBC and DNT Students',
    hindiName: 'अन्य पिछड़ा वर्ग (ओबीसी) एवं ईबीसी छात्रों हेतु पोस्ट-मैट्रिक छात्रवृत्ति',
    ministryOrDept: 'Ministry of Social Justice and Empowerment, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: 'Academic maintenance allowance up to ₹20,000/year plus tuition fee support for higher education.',
    benefitAmount: 'Up to ₹20,000/year + Tuition Fees',
    briefDescription: 'Centrally sponsored umbrella scheme offering financial support to Other Backward Classes (OBC), Economically Backward Classes (EBC), and De-notified Tribes (DNT) enrolled in post-matric studies.',
    detailedDescription: 'PM Young Achievers Scholarship Award Scheme for Vibrant India (YASASVI) streamlines post-matric financial grants for OBC/EBC candidates pursuing Class 11, 12, Polytechnic, Engineering, Medical, Arts, Science, or Commerce at recognized universities.',
    rules: {
      minAge: 15,
      maxAge: 32,
      allowedCategories: ['OBC', 'EWS'],
      maxFamilyIncome: 250000,
      allowedEducationLevels: ['11th_pass' as any, '12th_pass', 'diploma', 'undergraduate', 'postgraduate', 'vocational'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'OBC / Non-Creamy Layer (NCL) / EBC Certificate',
      'Income Certificate (family income not exceeding ₹2.5 Lakhs/year)',
      'Class 10 / 12 Passing Mark Sheet',
      'College Bonafide Certificate & Fee Structure',
      'Bank Account linked to Aadhaar'
    ],
    applicationProcedure: [
      'Visit National Scholarship Portal (NSP) portal scholarships.gov.in.',
      'Apply under the PM-YASASVI Post-Matric category.',
      'Enter academic institution AISHE/DISE code.',
      'Upload caste, income, and fee receipts.',
      'College Nodal Officer completes biometric/digital verification.'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://socialjustice.gov.in/schemes/yasasvi',
    lastVerifiedDate: '2026-09-30',
    isActive: true,
    tags: ['scholarship', 'obc', 'ebc', 'college', 'engineering', 'degree']
  },
  {
    id: 'pm-kisan-samman-nidhi',
    name: 'PM Kisan Samman Nidhi Yojana (PM-KISAN)',
    hindiName: 'प्रधानमंत्री किसान सम्मान निधि योजना',
    ministryOrDept: 'Ministry of Agriculture and Farmers Welfare, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Agriculture',
    benefitSummary: 'Direct financial assistance of ₹6,000 per year in 3 equal four-monthly installments of ₹2,000 via DBT.',
    benefitAmount: '₹6,000 / year (Direct Bank Transfer)',
    briefDescription: 'Income support to all landholding farmer families across India to supplement their financial needs for procuring inputs related to agriculture and domestic needs.',
    detailedDescription: 'Under the PM-KISAN scheme, ₹6,000 per year is transferred directly into the bank accounts of eligible farmer families in three installments of ₹2,000 each. Requires mandatory land records seeding, e-KYC via Aadhaar OTP or facial recognition.',
    rules: {
      minAge: 18,
      maxAge: 100,
      allowedOccupations: ['farmer', 'small_marginal_farmer'],
      maxLandHoldingAcres: 50, // All cultivable landholding families (subject to exclusion of institutional/high-income tax payers)
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card of the applicant farmer',
      'Land Ownership Record (Khata / Khatauni / RoR / 7/12 Extract)',
      'Active Bank Account seeded with Aadhaar and NPCI mapping',
      'Mobile number linked to Aadhaar for e-KYC verification'
    ],
    applicationProcedure: [
      'Open the official PM-KISAN portal at pmkisan.gov.in.',
      'Click on "Farmers Corner" -> "New Farmer Registration".',
      'Select Rural Farmer Registration or Urban Farmer Registration and enter Aadhaar number with State.',
      'Enter land details (Survey number, Khasra/Khata number, area in hectares) as per revenue records.',
      'Complete biometric or OTP e-KYC.',
      'State revenue department verifies land authenticity before installment disbursement.'
    ],
    officialApplicationUrl: 'https://pmkisan.gov.in',
    sourceUrl: 'https://pmkisan.gov.in/AboutScheme.aspx',
    lastVerifiedDate: '2026-10-10',
    isActive: true,
    tags: ['agriculture', 'farmer', 'kisan', 'income_support', 'dbt', 'pm_kisan']
  },
  {
    id: 'ayushman-bharat-pmjay',
    name: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)',
    hindiName: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना',
    ministryOrDept: 'National Health Authority (NHA), Ministry of Health & Family Welfare',
    jurisdiction: 'Central (PAN India)',
    category: 'Healthcare',
    benefitSummary: 'Cashless and paperless secondary and tertiary hospitalization cover up to ₹5,00,000 per family per year.',
    benefitAmount: '₹5,00,000 / family / year cashless hospital cover',
    briefDescription: 'World\'s largest government-funded health assurance scheme covering over 12 crore poor and vulnerable families (plus all citizens aged 70+ irrespective of income).',
    detailedDescription: 'Provides cashless treatment across 27,000+ empaneled public and private hospitals across India. Covers pre-hospitalization, medicines, diagnostic tests, surgeries, ICU, and post-hospitalization expenses. Recently expanded to include all senior citizens aged 70 years and above under Ayushman Vaya Vandana Card.',
    rules: {
      minAge: 0,
      maxAge: 120,
      allowedStates: ['All India'],
      customRuleDescription: 'Eligible if SECC 2011 vulnerable household, BPL/AAY ration card holder, OR any senior citizen aged 70+',
      alternativePathways: [
        {
          pathwayName: 'Ayushman Vaya Vandana (Senior Citizens aged 70+)',
          minAge: 70,
          maxAge: 120,
          allowedStates: ['All India']
        },
        {
          pathwayName: 'Priority Household / BPL / Antyodaya Card Holder',
          hasBplOrRationCard: true,
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Ration Card / NFSA Food Security Card / Parivar Pehchan Patra',
      'Mobile number linked with Aadhaar'
    ],
    applicationProcedure: [
      'Visit the Ayushman Bharat portal at beneficiary.nha.gov.in or download the Ayushman App.',
      'Log in with mobile number and verify via OTP.',
      'Search by Aadhaar number, Ration Card number, or PMJAY Family ID.',
      'Submit e-KYC using Aadhaar facial recognition or OTP.',
      'Download the personalized digital Ayushman Card immediately upon approval.'
    ],
    officialApplicationUrl: 'https://beneficiary.nha.gov.in',
    sourceUrl: 'https://pmjay.gov.in',
    lastVerifiedDate: '2026-10-20',
    isActive: true,
    tags: ['healthcare', 'health_insurance', 'cashless', 'hospital', 'senior_citizen', 'bpl']
  },
  {
    id: 'pm-awas-yojana-gramin',
    name: 'Pradhan Mantri Awaas Yojana - Gramin (PMAY-G)',
    hindiName: 'प्रधानमंत्री आवास योजना - ग्रामीण',
    ministryOrDept: 'Ministry of Rural Development, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Housing',
    benefitSummary: 'Financial grant of ₹1,20,000 in plains and ₹1,30,000 in hilly/difficult areas + 90 days MGNREGA wages + ₹12,000 for toilet.',
    benefitAmount: '₹1,20,000 to ₹1,30,000 + MGNREGA wages',
    briefDescription: 'Assistance for the construction of pucca houses with basic amenities to all houseless households and households living in kutcha and dilapidated houses in rural areas.',
    detailedDescription: 'The scheme provides financial aid credited directly to the beneficiary account in installments linked to construction progress (foundation, lintel, roof, completion) verified through geo-tagged photographs (AwaasApp).',
    rules: {
      minAge: 18,
      maxAge: 100,
      maxFamilyIncome: 300000,
      hasBplOrRationCard: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Bank Account Passbook',
      'MGNREGA Job Card Number',
      'Land / House site ownership document or Gram Panchayat certificate',
      'Affidavit of not owning a pucca house in India'
    ],
    applicationProcedure: [
      'Beneficiaries are identified using Awaas+ socio-economic survey through Gram Sabha.',
      'Contact Gram Rozgar Sevak or Panchayat Secretary with Aadhaar and bank details.',
      'Field inspector inspects site and uploads geo-tagged photo of kutcha house.',
      'Sanction order generated and first installment released to bank account via DBT.'
    ],
    officialApplicationUrl: 'https://pmayg.nic.in',
    sourceUrl: 'https://rural.gov.in/en/scheme/pradhan-mantri-awaas-yojana-gramin',
    lastVerifiedDate: '2026-09-15',
    isActive: true,
    tags: ['housing', 'rural', 'pucca_house', 'gramin', 'bpl', 'dbt']
  },
  {
    id: 'pm-vishwakarma-yojana',
    name: 'PM Vishwakarma Scheme',
    hindiName: 'प्रधानमंत्री विश्वकर्मा योजना',
    ministryOrDept: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    jurisdiction: 'Central (PAN India)',
    category: 'Livelihood',
    benefitSummary: 'Skill training (₹500/day stipend), ₹15,000 modern toolkit incentive, and collateral-free enterprise loan up to ₹3 Lakhs at 5% interest.',
    benefitAmount: '₹15,000 toolkit voucher + up to ₹3,00,000 loan at 5%',
    briefDescription: 'Comprehensive end-to-end support to traditional artisans and craftspeople working with hands and tools across 18 traditional trades.',
    detailedDescription: 'Trades supported include Carpenter, Blacksmith, Goldsmith, Potter, Sculptor, Cobbler, Mason, Basket/Mat/Broom maker, Doll & Toy maker, Barber, Garland maker, Washerman, Tailor, Fishing Net maker, and Boat builder. Provides PM Vishwakarma Certificate & ID card, basic/advanced training, and market linkages.',
    rules: {
      minAge: 18,
      maxAge: 70,
      allowedOccupations: ['artisan_craftsman', 'self_employed', 'daily_wage_worker'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card with linked active mobile number',
      'Bank Account details',
      'Ration Card / Family details',
      'Trade declaration and verification proof'
    ],
    applicationProcedure: [
      'Visit nearest Common Service Centre (CSC) or apply on pmvishwakarma.gov.in.',
      'Complete biometric authentication on CSC portal.',
      'Stage 1: Gram Panchayat / Urban Local Body verification.',
      'Stage 2: District Implementation Committee screening.',
      'Stage 3: National Committee screening and certificate issuance.',
      'Attend 5-7 days basic skill training and receive ₹15,000 e-voucher for tools.'
    ],
    officialApplicationUrl: 'https://pmvishwakarma.gov.in',
    sourceUrl: 'https://msme.gov.in/pm-vishwakarma',
    lastVerifiedDate: '2026-10-18',
    isActive: true,
    tags: ['artisan', 'craftsman', 'livelihood', 'toolkits', 'loan', 'msme', 'tailor', 'carpenter']
  },
  {
    id: 'sukanya-samriddhi-yojana',
    name: 'Sukanya Samriddhi Yojana (Beti Bachao Beti Padhao)',
    hindiName: 'सुकन्या समृद्धि योजना (बेटी बचाओ बेटी पढ़ाओ)',
    ministryOrDept: 'Ministry of Finance, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Women & Child',
    benefitSummary: 'High government-backed interest rate (8.2% p.a.), exempt-exempt-exempt (EEE) tax benefit under 80C, mature at age 21.',
    benefitAmount: 'High compound interest (8.2%+) + Full Tax Exemption',
    briefDescription: 'A small deposit savings scheme targeted at parents of girl children to build a dedicated fund for their higher education and marriage.',
    detailedDescription: 'Account can be opened by parents/legal guardians for a girl child from her birth until she turns 10 years of age. Minimum deposit ₹250 per financial year, maximum ₹1,50,000. Triple tax exemption on investment, interest earned, and maturity proceeds.',
    rules: {
      minAge: 0,
      maxAge: 10,
      allowedGenders: ['female'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Birth Certificate of the girl child (naming the child)',
      'Aadhaar Card and PAN card of the parent/guardian',
      'Address proof (Electricity bill, Ration card, Voter ID)',
      'Passport size photographs of child and guardian'
    ],
    applicationProcedure: [
      'Obtain Form-1 (Sukanya Samriddhi Account Opening Form) from any Post Office or authorized commercial bank branch.',
      'Fill in parent and child details and attach birth certificate copy.',
      'Submit initial deposit amount (minimum ₹250).',
      'Receive the physical SSY passbook with account number and IFSC code.',
      'Online deposits can be made via IPPB (India Post Payments Bank) or internet banking.'
    ],
    officialApplicationUrl: 'https://www.indiapost.gov.in',
    sourceUrl: 'https://www.nsiindia.gov.in',
    lastVerifiedDate: '2026-10-01',
    isActive: true,
    tags: ['girl_child', 'savings', 'women_child', 'education_fund', 'tax_saving']
  },
  {
    id: 'atal-pension-yojana',
    name: 'Atal Pension Yojana (APY)',
    hindiName: 'अटल पेंशन योजना',
    ministryOrDept: 'Pension Fund Regulatory and Development Authority (PFRDA) / Ministry of Finance',
    jurisdiction: 'Central (PAN India)',
    category: 'Social Security',
    benefitSummary: 'Guaranteed monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000, or ₹5,000 from age 60 for life.',
    benefitAmount: '₹1,000 to ₹5,000 / month guaranteed lifetime pension',
    briefDescription: 'Government-backed pension scheme targeted at workers in the unorganized sector to provide financial security in old age.',
    detailedDescription: 'Open to all Indian citizens aged 18 to 40 who are not income tax payers. The subscriber pays a modest monthly contribution based on joining age until reaching 60 years. On subscriber demise, exact pension is paid to spouse, and on demise of both, accumulated corpus is paid to nominee.',
    rules: {
      minAge: 18,
      maxAge: 40,
      allowedStates: ['All India'],
      customRuleDescription: 'Must be an Indian citizen aged 18-40 years and not an income tax assessee.'
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Active Savings Bank Account or Post Office savings account',
      'Registered mobile number for auto-debit alerts'
    ],
    applicationProcedure: [
      'Approach your bank branch or Post Office where you maintain a savings account.',
      'Fill out the APY registration form with nominee details and select desired monthly pension amount (₹1,000 to ₹5,000).',
      'Authorize monthly auto-debit facility from your savings account.',
      'Receive Permanent Retirement Account Number (PRAN) via SMS.',
      'Download e-PRAN card from npscra.nsdl.co.in.'
    ],
    officialApplicationUrl: 'https://www.npscra.nsdl.co.in',
    sourceUrl: 'https://www.pfrda.org.in',
    lastVerifiedDate: '2026-09-20',
    isActive: true,
    tags: ['pension', 'unorganized_worker', 'social_security', 'old_age_security', 'retirement']
  },
  {
    id: 'up-post-matric-general-obc-sc',
    name: 'Uttar Pradesh Post-Matric Scholarship & Fee Reimbursement Scheme',
    hindiName: 'उत्तर प्रदेश दशमोत्तर छात्रवृत्ति एवं शुल्क प्रतिपूर्ति योजना',
    ministryOrDept: 'Social Welfare Department, Government of Uttar Pradesh',
    jurisdiction: 'State',
    state: 'Uttar Pradesh',
    category: 'Scholarship',
    benefitSummary: 'Complete course fee reimbursement (up to ₹50,000+) + maintenance allowance for UP resident students.',
    benefitAmount: 'Full Fee Reimbursement + Academic Allowance',
    briefDescription: 'State-sponsored scheme for domicile students of Uttar Pradesh pursuing Post-Matric, ITI, Polytechnic, Engineering (B.Tech), Medical (MBBS/BAMS), MBA, MCA, B.Sc, B.Com, or B.Ed degrees.',
    detailedDescription: 'The Uttar Pradesh Scholarship and Fee Reimbursement Online System provides tuition reimbursement and scholarship to eligible domicile students studying in approved educational institutions located within or outside UP.',
    rules: {
      minAge: 16,
      maxAge: 35,
      allowedStates: ['Uttar Pradesh'],
      maxFamilyIncome: 250000, // ₹2,50,000 for SC/ST, ₹2,00,000 for General/OBC/Minority
      allowedEducationLevels: ['11th_pass' as any, '12th_pass', 'diploma', 'undergraduate', 'postgraduate', 'phd'],
      studentRequired: true
    },
    requiredDocuments: [
      'Uttar Pradesh Domicile / Residence Certificate (Niwas Praman Patra)',
      'Income Certificate issued by UP Tehsildar (Aay Praman Patra)',
      'Caste Certificate (Jati Praman Patra, if applicable)',
      'High School (Class 10) & Intermediate (Class 12) Marksheets',
      'Current course admission fee receipt and non-refundable fee breakdown',
      'Aadhaar card linked with active bank account in UP'
    ],
    applicationProcedure: [
      'Visit the UP Scholarship portal at scholarship.up.gov.in.',
      'Click "Student" -> "Registration" -> Select "Postmatric Other than Inter".',
      'Complete Aadhaar demographic and OTP authentication.',
      'Fill academic details, fee details, and upload caste & income certificates.',
      'Submit preliminary draft and verify all entries at your college scholarship counter.',
      'Submit final application online and deposit physical copy with required enclosures at your institute.',
      'Track PFMS status online.'
    ],
    officialApplicationUrl: 'https://scholarship.up.gov.in',
    sourceUrl: 'https://scholarship.up.gov.in/GeneralGuideline.aspx',
    lastVerifiedDate: '2026-10-12',
    isActive: true,
    tags: ['up_scholarship', 'uttar_pradesh', 'engineering', 'college', 'fee_reimbursement', 'btech']
  },
  {
    id: 'maharashtra-rajarshi-shahu-maharaj',
    name: 'Rajarshi Chhatrapati Shahu Maharaj Shikshan Shulkh Shishyavrutti Yojna (EBC)',
    hindiName: 'राजर्षी छत्रपती शाहू महाराज शिक्षण शुल्क शिष्यवृत्ती योजना (महाराष्ट्र)',
    ministryOrDept: 'Higher and Technical Education Department, Government of Maharashtra',
    jurisdiction: 'State',
    state: 'Maharashtra',
    category: 'Scholarship',
    benefitSummary: '50% tuition and exam fee reimbursement for professional courses (Engineering, Medical, MBA, Pharmacy, Architecture).',
    benefitAmount: '50% of Tuition & Exam Fees Reimbursed',
    briefDescription: 'Scholarship scheme by Maharashtra Government providing fee waiver to Economically Backward Class (EBC) students taking admission through CAP in government or private unaided colleges.',
    detailedDescription: 'Applicable to domicile students of Maharashtra admitted under Centralized Admission Process (CAP) in approved higher and technical education courses whose family annual income does not exceed ₹8,00,000.',
    rules: {
      minAge: 17,
      maxAge: 32,
      allowedStates: ['Maharashtra'],
      maxFamilyIncome: 800000, // ₹8 Lakhs
      allowedEducationLevels: ['undergraduate', 'postgraduate', 'diploma'],
      studentRequired: true
    },
    requiredDocuments: [
      'Maharashtra Domicile Certificate',
      'Tahashildar verified Annual Family Income Certificate (<= ₹8 Lakhs)',
      'CAP Allotment Letter for Engineering / Medical / Management admission',
      'HSC (12th) Marksheet & previous semester mark sheets',
      'College Fee Receipt',
      'Aadhaar linked bank account'
    ],
    applicationProcedure: [
      'Register on MahaDBT portal at mahadbt.maharashtra.gov.in.',
      'Complete Aadhaar e-KYC and create user profile.',
      'Select Department of Higher and Technical Education -> Rajarshi Chhatrapati Shahu Maharaj Scheme.',
      'Enter course details, CAP merit number, and upload fee receipt + income certificate.',
      'Submit application and follow institute-level scrutiny on MahaDBT dashboard.'
    ],
    officialApplicationUrl: 'https://mahadbt.maharashtra.gov.in',
    sourceUrl: 'https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AA',
    lastVerifiedDate: '2026-09-28',
    isActive: true,
    tags: ['maharashtra', 'ebc', 'engineering', 'higher_education', 'mahadbt', 'btech', 'medical']
  },
  {
    id: 'pm-svanidhi',
    name: 'PM Street Vendor\'s AtmaNirbhar Nidhi (PM SVANidhi)',
    hindiName: 'प्रधानमंत्री स्ट्रीट वेंडर्स आत्मनिर्भर निधि (पीएम स्वनिधि)',
    ministryOrDept: 'Ministry of Housing and Urban Affairs (MoHUA), Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Livelihood',
    benefitSummary: 'Collateral-free working capital micro-loans of ₹10,000 (1st tranche), ₹20,000 (2nd tranche), and ₹50,000 (3rd tranche) with 7% interest subsidy.',
    benefitAmount: 'Loans from ₹10,000 up to ₹50,000 + 7% Interest Subsidy',
    briefDescription: 'Special micro-credit facility empowering street vendors, hawkers, thelewala, and peri-urban vendors to restart and expand their livelihood.',
    detailedDescription: 'Provides formal institutional credit without collateral. On timely repayment of the first ₹10,000 loan within one year, borrowers are eligible for ₹20,000 second tranche, followed by ₹50,000 third tranche. An annual interest subsidy of 7% is credited via DBT, along with monthly cashback up to ₹100 for digital transactions.',
    rules: {
      minAge: 18,
      maxAge: 75,
      allowedOccupations: ['street_vendor', 'artisan_craftsman', 'self_employed', 'daily_wage_worker'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Vending Certificate / Identity Card issued by Urban Local Body (ULB) OR Letter of Recommendation (LoR)',
      'Bank Account Passbook / Statement',
      'Active mobile number'
    ],
    applicationProcedure: [
      'Access PM SVANidhi portal at pmsvanidhi.mohua.gov.in or visit a nearby CSC / Municipal Corporation office.',
      'Check vending status or apply for Letter of Recommendation (LoR) from Town Vending Committee (TVC).',
      'Select preferred lending institution (Public sector bank, Regional Rural Bank, or MFI).',
      'Submit digital application with Aadhaar authentication.',
      'Lender evaluates and disburses loan directly into beneficiary account.'
    ],
    officialApplicationUrl: 'https://pmsvanidhi.mohua.gov.in',
    sourceUrl: 'https://pmsvanidhi.mohua.gov.in/Home/Schemes',
    lastVerifiedDate: '2026-10-05',
    isActive: true,
    tags: ['street_vendor', 'microloan', 'livelihood', 'urban', 'vendor', 'pmsvanidhi']
  },
  {
    id: 'nmmss-scholarship',
    name: 'National Means-cum-Merit Scholarship Scheme (NMMSS)',
    hindiName: 'राष्ट्रीय साधन-सह-योग्यता छात्रवृत्ति योजना',
    ministryOrDept: 'Department of School Education & Literacy, Ministry of Education',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: '₹12,000 per annum (₹1,000/month) from Class 9 to Class 12 for meritorious students from economically weaker sections.',
    benefitAmount: '₹12,000 / year (Class 9 to 12)',
    briefDescription: 'Prevents dropout of meritorious students at class 8 stage and encourages them to continue secondary stage education.',
    detailedDescription: 'Awarded to students studying as regular students in Government, Government-aided, and local body schools. Selection is based on state-level Mental Ability Test (MAT) and Scholastic Aptitude Test (SAT) conducted in Class 8.',
    rules: {
      minAge: 12,
      maxAge: 19,
      maxFamilyIncome: 350000, // ₹3.5 Lakhs
      allowedEducationLevels: ['below_10th', '10th_pass', '12th_pass'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card of student',
      'Income Certificate (Parental annual income not more than ₹3,50,000)',
      'Class 7/8 Mark Sheet (minimum 55% marks or 50% for SC/ST)',
      'Certificate of passing State Level NMMSS Examination',
      'School Bonafide Certificate (Government/Aided school)',
      'Bank Account passbook linked to Aadhaar'
    ],
    applicationProcedure: [
      'Pass the State Level NMMSS Selection Test in Class 8.',
      'Once selected, register on National Scholarship Portal (NSP) scholarships.gov.in.',
      'Submit fresh application for Class 9 and renewal application for Classes 10, 11, and 12.',
      'School Principal verifies credentials and marks.',
      'Scholarship disbursed directly into student bank account.'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://dsel.education.gov.in/nmmss',
    lastVerifiedDate: '2026-09-18',
    isActive: true,
    tags: ['scholarship', 'school', 'class9_12', 'means_merit', 'education', 'merit']
  },
  // === AGRICULTURE (FARMERS) ===
  {
    id: 'pm-fasal-bima-yojana',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    hindiName: 'प्रधानमंत्री फसल बीमा योजना (PMFBY)',
    ministryOrDept: 'Ministry of Agriculture and Farmers Welfare, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Agriculture',
    benefitSummary: 'Comprehensive crop insurance against natural calamities, pests, and diseases at nominal farmer premium (2% Kharif, 1.5% Rabi, 5% commercial crops).',
    benefitAmount: 'Full Insured Crop Value Compensation (1.5%–2% Farmer Premium)',
    briefDescription: 'Affordable crop insurance protecting farmers from financial loss due to drought, flood, hailstorm, cyclone, unseasonal rain, pests, and post-harvest damage.',
    detailedDescription: 'Covers loanee and non-loanee farmers including sharecroppers and tenant farmers growing notified crops in notified areas. The remaining actuarial premium is heavily subsidized equally by Central and State Governments, with claim amounts credited directly via DBT.',
    rules: {
      minAge: 18,
      maxAge: 80,
      allowedOccupations: ['farmer', 'small_marginal_farmer'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Land Ownership Record (Khatauni / 7/12 Extract) or Valid Tenancy/Sharecropping Agreement',
      'Bank Account Passbook (Aadhaar-seeded for DBT claim payout)',
      'Sowing Declaration / Patwari Crop Certificate'
    ],
    applicationProcedure: [
      'Visit the official PMFBY portal at pmfby.gov.in or approach your nearest bank branch / CSC.',
      'Click on "Farmer Corner" and select "Apply for Crop Insurance Yourself".',
      'Select State, Season (Kharif/Rabi), and notified Crop name.',
      'Upload land record / sowing certificate and enter insured area in hectares.',
      'Pay the subsidized farmer premium online or at CSC and download policy receipt.'
    ],
    officialApplicationUrl: 'https://pmfby.gov.in',
    sourceUrl: 'https://pmfby.gov.in/ext/guidelines',
    lastVerifiedDate: '2026-10-15',
    isActive: true,
    tags: ['agriculture', 'farmer', 'kisan', 'crop_insurance', 'pmfby', 'land']
  },
  {
    id: 'kisan-credit-card',
    name: 'Kisan Credit Card (KCC) & Interest Subvention Scheme',
    hindiName: 'किसान क्रेडिट कार्ड (KCC) एवं ब्याज अनुदान योजना',
    ministryOrDept: 'Ministry of Agriculture & Farmers Welfare / Department of Financial Services',
    jurisdiction: 'Central (PAN India)',
    category: 'Agriculture',
    benefitSummary: 'Short-term crop & allied agricultural credit at an effective 4% annual interest rate (up to ₹3,00,000 on timely repayment), collateral-free up to ₹1.60 Lakhs.',
    benefitAmount: 'Credit Limit up to ₹3,00,000 at 4% Effective Interest',
    briefDescription: 'Provides timely and adequate institutional credit to farmers, animal husbandry, and fishery producers for seeds, fertilizers, equipment, and harvest expenses.',
    detailedDescription: 'Farmers receive a RuPay Kisan Debit Card with flexible withdrawal and repayment linked to crop harvest cycles. Base lending rate is 7% with an additional 3% Prompt Repayment Incentive (PRI), reducing net interest cost to just 4% per annum.',
    rules: {
      minAge: 18,
      maxAge: 75,
      allowedOccupations: ['farmer', 'small_marginal_farmer'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card and PAN Card / Voter ID',
      'Land Record (Khata / Khasra / 7/12 Extract) or Fisheries/Animal Husbandry Proof',
      'Passport-size photographs',
      'Existing Bank Savings Account details'
    ],
    applicationProcedure: [
      'Apply online via JanSamarth portal (jansamarth.in) under Agriculture Loan or visit your nearest Public Sector / Cooperative / Regional Rural Bank.',
      'Submit filled KCC application form along with Aadhaar and land cultivation proof.',
      'PM-KISAN beneficiaries can submit simplified one-page KCC saturation form.',
      'Bank verifies land parcel and sanctions credit limit within 14 working days.',
      'Collect RuPay KCC card and activate for agricultural purchases.'
    ],
    officialApplicationUrl: 'https://www.jansamarth.in',
    sourceUrl: 'https://agricoop.gov.in/en/Major',
    lastVerifiedDate: '2026-10-12',
    isActive: true,
    tags: ['agriculture', 'farmer', 'kisan', 'loan', 'credit_card', 'kcc', 'land']
  },
  {
    id: 'pm-kisan-maandhan-yojana',
    name: 'Pradhan Mantri Kisan Maandhan Yojana (PM-KMY)',
    hindiName: 'प्रधानमंत्री किसान मानधन योजना (PM-KMY)',
    ministryOrDept: 'Ministry of Agriculture and Farmers Welfare, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Agriculture',
    benefitSummary: 'Assured monthly pension of ₹3,000 after attaining age 60 for small and marginal farmers, with matching Central Government contribution.',
    benefitAmount: '₹3,000 / month assured pension from age 60',
    briefDescription: 'Voluntary and contributory old-age pension scheme for small and marginal farmers owning up to 2 hectares (5 acres) of cultivable land.',
    detailedDescription: 'Eligible farmers aged 18 to 40 contribute between ₹55 and ₹200 per month depending on entry age, and the Central Government matches an equal amount into the LIC-managed pension fund. In case of subscriber demise, 50% family pension is paid to the spouse.',
    rules: {
      minAge: 18,
      maxAge: 40,
      allowedOccupations: ['small_marginal_farmer', 'farmer'],
      maxLandHoldingAcres: 5,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Savings Bank Account / PM-KISAN Account Passbook with IFSC',
      'Land Ownership Record (up to 2 hectares / 5 acres)',
      'Active mobile number'
    ],
    applicationProcedure: [
      'Visit nearest Common Service Centre (CSC) or self-enroll via maandhan.in.',
      'Select "Pradhan Mantri Kisan Maandhan Yojana" and verify Aadhaar with OTP/biometrics.',
      'Enter land details, bank account, and nominee information.',
      'Pay first monthly installment (can also be auto-deducted from PM-KISAN benefit).',
      'Download your Kisan Pension Card with unique Pension Account Number.'
    ],
    officialApplicationUrl: 'https://maandhan.in',
    sourceUrl: 'https://maandhan.in/scheme/pmkmy',
    lastVerifiedDate: '2026-10-08',
    isActive: true,
    tags: ['agriculture', 'farmer', 'kisan', 'pension', 'social_security', 'land', 'income_support']
  },
  {
    id: 'pm-kusum-solar-pump',
    name: 'PM-KUSUM Solar Water Pump & Feeder Subsidy Scheme',
    hindiName: 'पीएम-कुसुम सोलर पंप एवं सौर ऊर्जा योजना',
    ministryOrDept: 'Ministry of New and Renewable Energy (MNRE), Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Agriculture',
    benefitSummary: 'Up to 60% government subsidy (30% Central + 30% State) + 30% institutional loan for installing standalone solar irrigation pumps up to 7.5 HP.',
    benefitAmount: '60% Capital Subsidy + 30% Loan on Solar Irrigation Pumps',
    briefDescription: 'Supports farmers in installing off-grid and grid-connected solar agricultural water pumps to eliminate diesel costs and earn extra income from surplus solar power.',
    detailedDescription: 'Farmers pay only 10% upfront margin for installing solar water pumps under Component B/C. Empaneled state agencies install, commission, and maintain the solar pump with 5-year warranty.',
    rules: {
      minAge: 18,
      maxAge: 80,
      allowedOccupations: ['farmer', 'small_marginal_farmer'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Land Ownership Record (Khatauni / 7/12 Extract)',
      'Bank Account Passbook',
      'Passport-size photograph & irrigation water source details'
    ],
    applicationProcedure: [
      'Visit the national PM-KUSUM portal (pmkusum.mnre.gov.in) to view your State Implementing Agency portal.',
      'Register on your State Agriculture / Renewable Energy department portal using Aadhaar and land record.',
      'Select required solar pump capacity (2 HP, 3 HP, 5 HP, or 7.5 HP).',
      'Upon feasibility approval, deposit the 10% farmer share online.',
      'Approved vendor installs the solar pump on the farm and conducts joint inspection.'
    ],
    officialApplicationUrl: 'https://pmkusum.mnre.gov.in',
    sourceUrl: 'https://mnre.gov.in/pm-kusum/',
    lastVerifiedDate: '2026-10-02',
    isActive: true,
    tags: ['agriculture', 'farmer', 'kisan', 'solar', 'subsidy', 'irrigation', 'land']
  },
  {
    id: 'smam-farm-mechanization',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM) Equipment Subsidy',
    hindiName: 'कृषि यंत्रीकरण उप-मिशन (SMAM) कृषि उपकरण सब्सिडी योजना',
    ministryOrDept: 'Ministry of Agriculture and Farmers Welfare, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Agriculture',
    benefitSummary: '40% to 50% financial subsidy on tractors, power tillers, rotavators, seed drills, threshers, and drones for small, marginal, SC/ST, and women farmers.',
    benefitAmount: '40%–50% Subsidy on Farm Machinery & Implements',
    briefDescription: 'Subsidizes purchase of modern agricultural machinery and establishment of Custom Hiring Centres (CHCs) to boost farm productivity and reduce manual drudgery.',
    detailedDescription: 'Small & marginal farmers, women, and SC/ST farmers receive up to 50% subsidy (others 40%) subject to ceiling limits per machine. Farmers can also rent costly harvesters and sprayers through CHCs.',
    rules: {
      minAge: 18,
      maxAge: 80,
      allowedOccupations: ['farmer', 'small_marginal_farmer'],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Land Record (RoR / Khatauni)',
      'Bank Passbook with IFSC code (for DBT subsidy)',
      'Caste Certificate (if claiming 50% SC/ST preference)',
      'Dealer Quotation & Invoice of approved agricultural machine'
    ],
    applicationProcedure: [
      'Visit the Direct Benefit Transfer in Agriculture Mechanization portal at agrimachinery.nic.in.',
      'Register as a Farmer using Aadhaar and State/District details.',
      'Select the machine category and submit application before state target cut-off.',
      'After lottery/sanction token generation, purchase machine from empaneled manufacturer and upload invoice.',
      'District Agriculture Officer inspects machine serial number before releasing DBT subsidy.'
    ],
    officialApplicationUrl: 'https://agrimachinery.nic.in',
    sourceUrl: 'https://agrimachinery.nic.in/Index/Index',
    lastVerifiedDate: '2026-09-25',
    isActive: true,
    tags: ['agriculture', 'farmer', 'kisan', 'subsidy', 'equipment', 'tractor', 'land']
  },
  // === SCHOLARSHIP (STUDENTS) ===
  {
    id: 'pm-usp-csss-scholarship',
    name: 'PM-USP Central Sector Scheme of Scholarship for College & University Students (CSSS)',
    hindiName: 'पीएम-यूएसपी कॉलेज एवं विश्वविद्यालय छात्रों के लिए केंद्रीय क्षेत्र छात्रवृत्ति योजना',
    ministryOrDept: 'Department of Higher Education, Ministry of Education',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: '₹12,000/year during first 3 years of Undergraduate study and ₹20,000/year in 4th/5th year and Postgraduate studies via DBT.',
    benefitAmount: '₹12,000 to ₹20,000 / year',
    briefDescription: 'Merit-cum-means scholarship for meritorious students above the 80th percentile in Class 12 Board Exams pursuing regular degree/professional courses.',
    detailedDescription: 'Up to 82,000 fresh scholarships are awarded annually (41,000 for boys, 41,000 for girls) across Science, Commerce, Humanities, Engineering, and Medical streams, renewable up to 5 years subject to 50% marks and 75% attendance.',
    rules: {
      minAge: 17,
      maxAge: 25,
      maxFamilyIncome: 450000,
      allowedEducationLevels: ['12th_pass', 'undergraduate', 'postgraduate'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Class 12 Board Mark Sheet (above 80th percentile in respective stream)',
      'Parental Annual Income Certificate (<= ₹4,50,000)',
      'College Bonafide & Current Admission Proof',
      'Aadhaar-seeded Bank Account Passbook'
    ],
    applicationProcedure: [
      'Generate One-Time Registration (OTR) on the National Scholarship Portal (scholarships.gov.in).',
      'Apply under Department of Higher Education -> Central Sector Scheme of Scholarship.',
      'Enter Class 12 Roll Number, Board name, and college AISHE code.',
      'Upload income certificate and academic mark sheet.',
      'Submit application and get verification completed by Institution Nodal Officer and State Education Board.'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.education.gov.in/scholarships-education-loan-0',
    lastVerifiedDate: '2026-10-14',
    isActive: true,
    tags: ['scholarship', 'education', 'college', 'degree', 'undergraduate', 'postgraduate', 'merit', 'dbt']
  },
  {
    id: 'aicte-pragati-girls',
    name: 'AICTE Pragati Scholarship Scheme for Girl Students',
    hindiName: 'एआईसीटीई प्रगति बालिका तकनीकी शिक्षा छात्रवृत्ति योजना',
    ministryOrDept: 'All India Council for Technical Education (AICTE), Ministry of Education',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: '₹50,000 per annum lump-sum financial grant for every year of study (up to 4 years for Degree, 3 years for Diploma) in AICTE-approved colleges.',
    benefitAmount: '₹50,000 / year for Technical Degree/Diploma',
    briefDescription: 'Empowerment scholarship exclusively for girl students admitted into 1st year (or lateral entry 2nd year) of AICTE-approved Engineering, Pharmacy, Architecture, or Polytechnic Diploma courses.',
    detailedDescription: 'Supports up to two girl children per family whose annual parental income is up to ₹8 Lakhs. The ₹50,000 annual grant covers tuition fees, books, laptop/software, and academic expenses.',
    rules: {
      minAge: 16,
      maxAge: 30,
      allowedGenders: ['female'],
      maxFamilyIncome: 800000,
      allowedEducationLevels: ['10th_pass', '12th_pass', 'diploma', 'undergraduate'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Class 10 and Class 12 Mark Sheets',
      'Family Income Certificate issued by Tehsildar/Competent Authority (<= ₹8,00,000)',
      'Admission Letter / Fee Receipt from AICTE-approved Institution',
      'Parent Self-Declaration for maximum two girl children',
      'Aadhaar-linked Bank Account details'
    ],
    applicationProcedure: [
      'Register on the National Scholarship Portal (scholarships.gov.in) using OTR.',
      'Select AICTE -> Pragati Scholarship Scheme for Girl Students (Degree or Diploma).',
      'Fill academic, family, and AICTE institution details accurately.',
      'Upload scanned income certificate, admission receipt, and mark sheets.',
      'Submit online and ensure timely verification by your College Nodal Officer and AICTE.'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati/General-Instructions',
    lastVerifiedDate: '2026-10-10',
    isActive: true,
    tags: ['scholarship', 'girl_child', 'women_child', 'engineering', 'diploma', 'college', 'education', 'aicte']
  },
  {
    id: 'aicte-saksham-pwd',
    name: 'AICTE Saksham Scholarship Scheme for Specially-Abled Students',
    hindiName: 'एआईसीटीई सक्षम दिव्यांग छात्र तकनीकी छात्रवृत्ति योजना',
    ministryOrDept: 'All India Council for Technical Education (AICTE), Ministry of Education',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: '₹50,000 per annum grant for tuition, study material, and assistive devices for students with 40%+ disability pursuing technical Degree or Diploma.',
    benefitAmount: '₹50,000 / year for Specially-Abled Technical Students',
    briefDescription: 'Dedicated central scholarship supporting every eligible specially-abled student (40% or more disability) enrolled in AICTE-approved technical diploma or undergraduate degree courses.',
    detailedDescription: 'Every eligible applicant with certified benchmark disability (>=40%) and annual family income up to ₹8 Lakhs receives assured financial support of ₹50,000 per year directly into their bank account.',
    rules: {
      minAge: 16,
      maxAge: 35,
      disabilityRequired: true,
      maxFamilyIncome: 800000,
      allowedEducationLevels: ['10th_pass', '12th_pass', 'diploma', 'undergraduate'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'UDID Card / Disability Certificate (>= 40% benchmark disability)',
      'Annual Family Income Certificate (<= ₹8,00,000)',
      'Class 10 / 12 Mark Sheet and Admission Confirmation in AICTE College',
      'Aadhaar-linked Bank Passbook'
    ],
    applicationProcedure: [
      'Create OTR account on scholarships.gov.in (National Scholarship Portal).',
      'Choose AICTE -> Saksham Scholarship Scheme for Specially-Abled Students.',
      'Enter UDID number, disability percentage, and college admission details.',
      'Upload disability certificate, income certificate, and fee receipt.',
      'Complete institute-level verification through College Principal / Nodal Officer.'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Saksham/General-Instructions',
    lastVerifiedDate: '2026-10-05',
    isActive: true,
    tags: ['scholarship', 'pwd', 'disability', 'engineering', 'diploma', 'college', 'education', 'dbt']
  },
  {
    id: 'pm-vidyalaxmi-education-loan',
    name: 'Pradhan Mantri Vidyalaxmi Scheme (PM-Vidyalaxmi)',
    hindiName: 'प्रधानमंत्री विद्यालक्ष्मी शिक्षा ऋण योजना',
    ministryOrDept: 'Department of Higher Education, Ministry of Education',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: 'Collateral-free, guarantor-free education loans + 75% government credit guarantee (up to ₹7.5L loan) + full or 3% interest subvention.',
    benefitAmount: 'Collateral-Free Higher Education Loan + Up to 100% Interest Subvention',
    briefDescription: 'Ensures no meritorious student is denied higher education due to financial constraints by offering easy bank loans and interest subsidies for top Quality Higher Education Institutions (QHEIs).',
    detailedDescription: 'Students with family income up to ₹4.5 Lakhs receive full interest subvention under PM-USP CSIS during moratorium; students with family income up to ₹8 Lakhs receive 3% interest subvention on loans up to ₹10 Lakhs.',
    rules: {
      minAge: 16,
      maxAge: 35,
      maxFamilyIncome: 800000,
      allowedEducationLevels: ['12th_pass', 'undergraduate', 'postgraduate', 'phd'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card & PAN Card of student and co-applicant parent',
      'Admission Offer Letter from NIRF-ranked / recognized Higher Education Institution',
      'Official Fee Structure & Mark Sheets (Class 10, 12, Entrance Exam Rank)',
      'Income Certificate issued by State Revenue Authority (<= ₹8,00,000 for interest subvention)'
    ],
    applicationProcedure: [
      'Register on the unified PM-Vidyalaxmi Portal at pmvidyalaxmi.co.in.',
      'Check whether your admitted college/university is listed among eligible QHEIs.',
      'Submit the unified Common Education Loan Application Form and select preferred banks.',
      'Apply simultaneously for 3% or full interest subvention voucher by uploading income certificate.',
      'Track digital loan sanction and interest subvention disbursement on the portal.'
    ],
    officialApplicationUrl: 'https://pmvidyalaxmi.co.in',
    sourceUrl: 'https://www.education.gov.in/pm-vidyalaxmi',
    lastVerifiedDate: '2026-10-18',
    isActive: true,
    tags: ['scholarship', 'education', 'education_loan', 'college', 'degree', 'engineering', 'medical', 'undergraduate']
  },
  {
    id: 'pre-matric-sc-st-obc-scholarship',
    name: 'Pre-Matric Scholarship Scheme for SC, ST & OBC Students (Classes 9–10)',
    hindiName: 'कक्षा 9-10 के SC, ST एवं OBC छात्रों के लिए प्री-मैट्रिक छात्रवृत्ति योजना',
    ministryOrDept: 'Ministry of Social Justice & Empowerment / Ministry of Tribal Affairs',
    jurisdiction: 'Central (PAN India)',
    category: 'Scholarship',
    benefitSummary: 'Annual scholarship of ₹3,500 (Day Scholars) to ₹7,000 (Hostellers) plus book/ad-hoc grant for Class 9 and Class 10 students.',
    benefitAmount: '₹3,500 to ₹7,000 / year (Classes 9–10)',
    briefDescription: 'Supports children from SC, ST, and OBC households studying in Classes 9 and 10 to reduce school dropouts during transition to secondary education.',
    detailedDescription: 'Covers tuition/incidental school expenses for full-time regular students in Government or Government-recognized schools whose annual parental income is up to ₹2,50,000.',
    rules: {
      minAge: 12,
      maxAge: 18,
      allowedCategories: ['SC', 'ST', 'OBC'],
      maxFamilyIncome: 250000,
      allowedEducationLevels: ['below_10th'],
      studentRequired: true,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card of Student',
      'Valid Caste Certificate (SC / ST / OBC)',
      'Parental Income Certificate (<= ₹2,50,000 per annum)',
      'Class 8 / Class 9 Passing Mark Sheet & School Bonafide Certificate',
      'Bank Passbook linked with student Aadhaar'
    ],
    applicationProcedure: [
      'Register on National Scholarship Portal (scholarships.gov.in) or respective State Scholarship Portal.',
      'Have parents/guardians verify Aadhaar consent for minor applicants.',
      'Select Pre-Matric Scholarship Scheme under Social Justice / Tribal Affairs.',
      'Upload caste certificate, income certificate, and school bonafide letter.',
      'School Principal verifies enrollment before PFMS direct bank transfer.'
    ],
    officialApplicationUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://socialjustice.gov.in/schemes/29',
    lastVerifiedDate: '2026-09-29',
    isActive: true,
    tags: ['scholarship', 'school', 'education', 'sc', 'st', 'obc', 'dbt']
  },
  // === WOMEN & CHILD ===
  {
    id: 'pm-matru-vandana-yojana',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY 2.0)',
    hindiName: 'प्रधानमंत्री मातृ वंदना योजना (PMMVY 2.0)',
    ministryOrDept: 'Ministry of Women and Child Development, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Women & Child',
    benefitSummary: 'Maternity cash benefit of ₹5,000 in 2 installments for the first child, plus ₹6,000 lump-sum for the second child if the second child is a girl.',
    benefitAmount: '₹5,000 (1st Child) & ₹6,000 (2nd Girl Child) via DBT',
    briefDescription: 'Direct cash maternity support for pregnant women and lactating mothers to compensate for wage loss and promote maternal and child nutrition.',
    detailedDescription: 'Covers women belonging to SC/ST, BPL/Ration card holders, PMJAY beneficiaries, E-Shram card holders, women farmers (PM-KISAN), and families with annual income below ₹8 Lakhs. Disbursed directly into the woman\'s Aadhaar-linked bank/post office account.',
    rules: {
      minAge: 18,
      maxAge: 49,
      allowedGenders: ['female'],
      maxFamilyIncome: 800000,
      allowedStates: ['All India'],
      alternativePathways: [
        {
          minAge: 18,
          maxAge: 49,
          allowedGenders: ['female'],
          allowedCategories: ['SC', 'ST'],
          allowedStates: ['All India']
        },
        {
          minAge: 18,
          maxAge: 49,
          allowedGenders: ['female'],
          hasBplOrRationCard: true,
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card of Mother (linked to own bank account)',
      'MCP (Mother & Child Protection) Card from Anganwadi / Health Centre',
      'Child Birth Certificate / Immunization Record (for 2nd installment)',
      'Category / Income / BPL Ration Card / E-Shram eligibility proof'
    ],
    applicationProcedure: [
      'Register early pregnancy at your nearest Anganwadi Centre (AWC) or ASHA Worker.',
      'Apply online at the PMMVY Citizen Portal (pmmvy.wcd.gov.in) or via Anganwadi worker on PMMVY-CAS.',
      'Upload Aadhaar, MCP card details, and bank passbook.',
      'Receive ₹3,000 first installment upon pregnancy registration & antenatal check-up.',
      'Receive ₹2,000 second installment after childbirth registration and primary child vaccinations.'
    ],
    officialApplicationUrl: 'https://pmmvy.wcd.gov.in',
    sourceUrl: 'https://wcd.gov.in/schemes/pradhan-mantri-matru-vandana-yojana',
    lastVerifiedDate: '2026-10-16',
    isActive: true,
    tags: ['women_child', 'maternity', 'pregnant_women', 'dbt', 'healthcare', 'girl_child']
  },
  {
    id: 'pm-ujjwala-yojana',
    name: 'Pradhan Mantri Ujjwala Yojana (PMUY 2.0)',
    hindiName: 'प्रधानमंत्री उज्ज्वला योजना (PMUY 2.0)',
    ministryOrDept: 'Ministry of Petroleum and Natural Gas, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Women & Child',
    benefitSummary: 'Deposit-free LPG gas connection, free first refill & hotplate stove, plus ₹300/cylinder targeted subsidy on up to 12 refills per year.',
    benefitAmount: 'Free LPG Connection + Stove + ₹300/Cylinder Refill Subsidy',
    briefDescription: 'Provides clean LPG cooking fuel connections in the name of adult women from poor, BPL, Antyodaya, SC/ST, and vulnerable rural/urban households.',
    detailedDescription: 'Eliminates indoor smoke from firewood and coal by funding ₹1,600 per connection directly to Oil Marketing Companies plus interest-free loan option and targeted ₹300 DBT refill subsidy per 14.2 kg cylinder.',
    rules: {
      minAge: 18,
      maxAge: 100,
      allowedGenders: ['female'],
      hasBplOrRationCard: true,
      allowedStates: ['All India'],
      alternativePathways: [
        {
          minAge: 18,
          maxAge: 100,
          allowedGenders: ['female'],
          allowedCategories: ['SC', 'ST'],
          allowedStates: ['All India']
        },
        {
          minAge: 18,
          maxAge: 100,
          allowedGenders: ['female'],
          maxFamilyIncome: 250000,
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card of the adult woman applicant (as PoI & PoA)',
      'Ration Card (BPL / Antyodaya / State Food Security Card) or Family Self-Declaration for Migrant Households',
      'Bank Account Number and IFSC',
      'Passport-size photograph'
    ],
    applicationProcedure: [
      'Visit the official PMUY portal at pmuy.gov.in and click "Apply for New Ujjwala 2.0 Connection".',
      'Choose your preferred LPG distributor (Indane, Bharatgas, or HP Gas).',
      'Verify mobile number via OTP, complete Aadhaar e-KYC, and upload Ration Card.',
      'Submit printed KYC form to your nearest LPG distributorship.',
      'Gas agency verifies there is no existing LPG connection in the household and installs cylinder & stove.'
    ],
    officialApplicationUrl: 'https://pmuy.gov.in',
    sourceUrl: 'https://www.pmuy.gov.in/ujjwala2.html',
    lastVerifiedDate: '2026-10-14',
    isActive: true,
    tags: ['women_child', 'lpg', 'bpl', 'subsidy', 'clean_cooking', 'dbt']
  },
  {
    id: 'lakhpati-didi-nrlm',
    name: 'Lakhpati Didi Scheme (DAY-NRLM Women SHG Enterprise Support)',
    hindiName: 'लखपति दीदी योजना (महिला स्वयं सहायता समूह आजीविका मिशन)',
    ministryOrDept: 'Ministry of Rural Development, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Women & Child',
    benefitSummary: 'Interest-subsidized SHG enterprise loans, revolving community funds (₹15,000–₹1.5L+), Drone/Agri-Sakhi training, and market linkage to earn ₹1 Lakh+/year.',
    benefitAmount: 'Skill Training + Collateral-Free SHG Credit & Enterprise Grants',
    briefDescription: 'Empowers women members of Deendayal Antyodaya Yojana - National Rural Livelihoods Mission (DAY-NRLM) Self-Help Groups to build sustainable micro-enterprises earning over ₹1 Lakh annually.',
    detailedDescription: 'Provides financial literacy, livelihood planning, technical training (tailoring, dairy, drone operation, LED making, food processing), interest subvention on bank credit, and e-commerce market access.',
    rules: {
      minAge: 18,
      maxAge: 60,
      allowedGenders: ['female'],
      allowedOccupations: [
        'homemaker',
        'self_employed',
        'artisan_craftsman',
        'agricultural_labour',
        'daily_wage_worker',
        'unemployed',
        'small_marginal_farmer',
        'farmer'
      ],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Self-Help Group (SHG) Membership Passbook / NRLM Registration ID',
      'Active Savings Bank Account',
      'Livelihood / Micro-Enterprise Business Plan prepared with Block Mission Unit'
    ],
    applicationProcedure: [
      'Join a recognized women Self-Help Group (SHG) at your Gram Panchayat or Ward level via aajeevika.gov.in.',
      'Contact your Village Organization (VO) or Block Mission Management Unit (BMMU).',
      'Complete SHG basic financial literacy and skill training module.',
      'Submit micro-enterprise livelihood plan to access Community Investment Fund (CIF) and bank linkage loan.'
    ],
    officialApplicationUrl: 'https://aajeevika.gov.in',
    sourceUrl: 'https://lakhpatididi.gov.in',
    lastVerifiedDate: '2026-10-12',
    isActive: true,
    tags: ['women_child', 'livelihood', 'shg', 'loan', 'micro_enterprise', 'rural', 'skill_training']
  },
  {
    id: 'stand-up-india',
    name: 'Stand-Up India Enterprise Loan Scheme (Women & SC/ST)',
    hindiName: 'स्टैंड-अप इंडिया उद्यम ऋण योजना (महिला एवं SC/ST उद्यमी)',
    ministryOrDept: 'Department of Financial Services, Ministry of Finance',
    jurisdiction: 'Central (PAN India)',
    category: 'Women & Child',
    benefitSummary: 'Composite bank loans between ₹10 Lakhs and ₹1 Crore (covering up to 85% project cost) for setting up a new greenfield business in manufacturing, services, or trading.',
    benefitAmount: '₹10 Lakhs to ₹1 Crore Bank Loan (Greenfield Business)',
    briefDescription: 'Facilitates institutional bank loans for at least one Women borrower and one SC/ST borrower per bank branch for establishing a new enterprise.',
    detailedDescription: 'Covers both term loan and working capital up to ₹1 Crore with RuPay debit card, 18-month moratorium, 7-year repayment, and Credit Guarantee Fund (CGFSI) backing reducing collateral burden.',
    rules: {
      minAge: 18,
      maxAge: 65,
      allowedGenders: ['female'],
      allowedStates: ['All India'],
      alternativePathways: [
        {
          minAge: 18,
          maxAge: 65,
          allowedCategories: ['SC', 'ST'],
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card, PAN Card, and Address Proof',
      'Caste Certificate (if applying under SC/ST pathway)',
      'Detailed Project Report (DPR) for greenfield enterprise',
      'Quotations for machinery/equipment and premise lease/ownership agreement',
      'Bank statement & Udyam Registration (if obtained)'
    ],
    applicationProcedure: [
      'Visit the official Stand-Up Mitra portal at standupmitra.in or JanSamarth (jansamarth.in).',
      'Register as a New Entrepreneur and select Handholding Support if you need DPR assistance.',
      'Fill in business sector (Manufacturing, Services, Trading, or Agri-allied), loan amount, and preferred local bank branch.',
      'Submit online application and attend branch appraisal meeting with DPR and KYC documents.'
    ],
    officialApplicationUrl: 'https://www.standupmitra.in',
    sourceUrl: 'https://www.standupmitra.in/Home/SUISchemes',
    lastVerifiedDate: '2026-10-01',
    isActive: true,
    tags: ['women_child', 'loan', 'business', 'livelihood', 'msme', 'sc', 'st', 'entrepreneur']
  },
  {
    id: 'janani-suraksha-yojana',
    name: 'Janani Suraksha Yojana (JSY) Institutional Delivery Assistance',
    hindiName: 'जननी सुरक्षा योजना (JSY) संस्थागत प्रसव सहायता',
    ministryOrDept: 'National Health Mission (NHM), Ministry of Health & Family Welfare',
    jurisdiction: 'Central (PAN India)',
    category: 'Women & Child',
    benefitSummary: 'Cash assistance of ₹1,400 (rural) to ₹1,000 (urban) in Low Performing States — and ₹700/₹600 in High Performing States — for safe hospital delivery.',
    benefitAmount: '₹600 to ₹1,400 Direct Cash Assistance + Free Hospital Delivery',
    briefDescription: 'Safe motherhood intervention promoting institutional childbirth in Government or accredited private health facilities to reduce maternal and neonatal mortality.',
    detailedDescription: 'Pregnant women from BPL, SC, and ST households receive direct cash support along with free antenatal check-ups, delivery care, medicines, and free transport under Janani Shishu Suraksha Karyakram.',
    rules: {
      minAge: 18,
      maxAge: 49,
      allowedGenders: ['female'],
      hasBplOrRationCard: true,
      allowedStates: ['All India'],
      alternativePathways: [
        {
          minAge: 18,
          maxAge: 49,
          allowedGenders: ['female'],
          allowedCategories: ['SC', 'ST'],
          allowedStates: ['All India']
        },
        {
          minAge: 18,
          maxAge: 49,
          allowedGenders: ['female'],
          maxFamilyIncome: 250000,
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card of pregnant woman',
      'BPL / Ration Card or SC/ST Certificate',
      'Mother & Child Protection (MCP) / JSY Card',
      'Bank Account Passbook (for DBT payment)',
      'Delivery Discharge Certificate from Government/Accredited Hospital'
    ],
    applicationProcedure: [
      'Register pregnancy with your local ASHA worker or Government Primary Health Centre (PHC) / Sub-Centre.',
      'Obtain your JSY / Mother & Child Protection (MCP) card and complete antenatal visits.',
      'Deliver at a Government Hospital or JSY-accredited private hospital.',
      'Hospital verifies documents and initiates JSY DBT payout into mother\'s bank account.'
    ],
    officialApplicationUrl: 'https://www.myscheme.gov.in/schemes/jsy',
    sourceUrl: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
    lastVerifiedDate: '2026-09-22',
    isActive: true,
    tags: ['women_child', 'healthcare', 'maternity', 'bpl', 'dbt', 'hospital']
  },
  // === HOUSING & LIVELIHOOD ===
  {
    id: 'pm-awas-yojana-urban',
    name: 'Pradhan Mantri Awas Yojana - Urban 2.0 (PMAY-U 2.0)',
    hindiName: 'प्रधानमंत्री आवास योजना - शहरी 2.0 (PMAY-U 2.0)',
    ministryOrDept: 'Ministry of Housing and Urban Affairs (MoHUA), Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Housing',
    benefitSummary: 'Central housing subsidy up to ₹2.50 Lakhs (BLC/AHP) or 4% Interest Subsidy up to ₹1.80 Lakhs on home loans (ISS) for urban EWS/LIG/MIG families.',
    benefitAmount: 'Up to ₹2,50,000 Housing Grant or 4% Home Loan Subsidy',
    briefDescription: 'Supports urban Economically Weaker Section (EWS), Low Income Group (LIG), and Middle Income Group (MIG) families without a pucca house to build or buy an all-weather home.',
    detailedDescription: 'PMAY-U 2.0 covers EWS (income up to ₹3L), LIG (up to ₹6L), and MIG (up to ₹9L) urban households with four verticals including Beneficiary-Led Construction (BLC) and Interest Subsidy Scheme (ISS) on loans up to ₹25 Lakhs.',
    rules: {
      minAge: 18,
      maxAge: 100,
      maxFamilyIncome: 900000,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card of applicant and family members',
      'Annual Family Income Proof (up to ₹3L EWS, ₹6L LIG, ₹9L MIG)',
      'Land ownership patta / sale agreement (for BLC) or Bank Loan details (for ISS)',
      'Active Bank Passbook & Affidavit of owning no pucca house anywhere in India'
    ],
    applicationProcedure: [
      'Visit the PMAY-U 2.0 Unified Web Portal at pmay-urban.gov.in.',
      'Click "Apply for PMAY-U 2.0" and verify eligibility by selecting urban income group and vertical.',
      'Complete Aadhaar verification and upload income/land documents.',
      'Urban Local Body (ULB) / Bank verifies application before releasing installment or interest subsidy.'
    ],
    officialApplicationUrl: 'https://pmay-urban.gov.in',
    sourceUrl: 'https://pmaymis.gov.in',
    lastVerifiedDate: '2026-10-18',
    isActive: true,
    tags: ['housing', 'urban', 'pucca_house', 'subsidy', 'home_loan', 'dbt']
  },
  {
    id: 'pm-surya-ghar-muft-bijli',
    name: 'PM Surya Ghar: Muft Bijli Yojana (Rooftop Solar Subsidy)',
    hindiName: 'पीएम सूर्य घर: मुफ्त बिजली योजना (रूफटॉप सोलर सब्सिडी)',
    ministryOrDept: 'Ministry of New and Renewable Energy (MNRE), Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Housing',
    benefitSummary: 'Central subsidy up to ₹78,000 (₹30,000/kW up to 2 kW + ₹18,000 for 3rd kW) on residential rooftop solar panels + up to 300 units free electricity/month.',
    benefitAmount: 'Up to ₹78,000 Direct Solar Subsidy + Free Electricity Savings',
    briefDescription: 'Helps 1 crore Indian residential households install grid-connected rooftop solar panels with fast DBT subsidy and low-interest collateral-free bank loans.',
    detailedDescription: 'Covers 1 kW (₹30,000 subsidy), 2 kW (₹60,000 subsidy), and 3 kW+ (₹78,000 capped subsidy) systems for residential electricity consumers. Surplus solar power exported to the grid earns net-metering credits.',
    rules: {
      minAge: 18,
      maxAge: 100,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Latest Residential Electricity Bill (Consumer Number & DISCOM)',
      'Bank Account Passbook / Cancelled Cheque (for DBT subsidy)',
      'Roof ownership / NOC proof'
    ],
    applicationProcedure: [
      'Register on the National Portal at pmsuryaghar.gov.in using your State, Electricity DISCOM, and Consumer Number.',
      'Submit online application for rooftop solar feasibility approval.',
      'Select a registered vendor on the portal and get the rooftop solar plant installed.',
      'Submit plant installation details and apply for Net Meter inspection by your DISCOM.',
      'Upon commissioning certificate, subsidy up to ₹78,000 is credited directly to your bank account within 30 days.'
    ],
    officialApplicationUrl: 'https://pmsuryaghar.gov.in',
    sourceUrl: 'https://www.pmsuryaghar.gov.in',
    lastVerifiedDate: '2026-10-19',
    isActive: true,
    tags: ['housing', 'solar', 'electricity', 'subsidy', 'dbt', 'clean_energy']
  },
  {
    id: 'pm-mudra-yojana',
    name: 'Pradhan Mantri MUDRA Yojana (PMMY) Business Micro-Loans',
    hindiName: 'प्रधानमंत्री मुद्रा योजना (PMMY) व्यवसाय ऋण',
    ministryOrDept: 'Department of Financial Services, Ministry of Finance',
    jurisdiction: 'Central (PAN India)',
    category: 'Livelihood',
    benefitSummary: 'Collateral-free institutional business loans under Shishu (up to ₹50,000), Kishore (₹50k–₹5L), Tarun (₹5L–₹10L), and Tarun Plus (₹10L–₹20L).',
    benefitAmount: 'Collateral-Free Business Loans from ₹50,000 up to ₹20 Lakhs',
    briefDescription: 'Provides affordable institutional credit without third-party guarantee or collateral to non-corporate, non-farm small & micro enterprises, shopkeepers, tailors, artisans, and youth.',
    detailedDescription: 'Covers trading, manufacturing, food processing, repair shops, transport, beauty parlors, agri-allied activities, and service startups. Available through Commercial Banks, RRBs, Small Finance Banks, MFIs, and JanSamarth online.',
    rules: {
      minAge: 18,
      maxAge: 65,
      allowedOccupations: [
        'self_employed',
        'artisan_craftsman',
        'street_vendor',
        'daily_wage_worker',
        'unemployed',
        'small_marginal_farmer'
      ],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card & PAN Card',
      'Passport-size photographs & Address Proof',
      'Business Plan / Machinery Quotation & Shop/Udyam Registration (for Kishore/Tarun)',
      'Last 6 months Bank Account Statement (if available)'
    ],
    applicationProcedure: [
      'Apply digitally through JanSamarth (jansamarth.in) or approach any PSU/Private Bank, RRB, or MFI branch.',
      'Select Business Activity Loan -> Pradhan Mantri MUDRA Yojana (Shishu / Kishore / Tarun).',
      'Fill in personal KYC, business details, and required loan amount.',
      'Submit application and business quotations for bank credit appraisal without collateral.'
    ],
    officialApplicationUrl: 'https://www.jansamarth.in',
    sourceUrl: 'https://www.mudra.org.in',
    lastVerifiedDate: '2026-10-16',
    isActive: true,
    tags: ['livelihood', 'business', 'loan', 'msme', 'microloan', 'self_employed', 'entrepreneur']
  },
  // === SOCIAL SECURITY ===
  {
    id: 'pm-suraksha-bima-yojana',
    name: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
    hindiName: 'प्रधानमंत्री सुरक्षा बीमा योजना (PMSBY)',
    ministryOrDept: 'Department of Financial Services, Ministry of Finance',
    jurisdiction: 'Central (PAN India)',
    category: 'Social Security',
    benefitSummary: '₹2,00,000 accidental death and permanent total disability insurance cover (₹1,00,000 for partial permanent disability) at just ₹20 per year.',
    benefitAmount: '₹2,00,000 Accident Insurance at ₹20 / year',
    briefDescription: 'Affordable personal accident insurance cover available to all Indian bank or post office account holders aged 18 to 70 years.',
    detailedDescription: 'Auto-debited annually (₹20 between May 25 and May 31) from the subscriber\'s savings bank account. Protects families of workers, farmers, students, and homemakers against accidental death or permanent loss of limbs/eyesight.',
    rules: {
      minAge: 18,
      maxAge: 70,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card (linked as primary KYC to bank account)',
      'Active Savings Bank or Post Office Account with minimum ₹20 balance',
      'Nominee details (Name, Relationship, Date of Birth)'
    ],
    applicationProcedure: [
      'Log in to your bank\'s net banking / mobile banking app or visit your bank branch / Bank Mitra.',
      'Select Social Security Schemes -> Pradhan Mantri Suraksha Bima Yojana (PMSBY).',
      'Provide nominee details and consent for ₹20 annual auto-debit.',
      'Download your digital Certificate of Insurance immediately.'
    ],
    officialApplicationUrl: 'https://www.jansuraksha.gov.in',
    sourceUrl: 'https://jansuraksha.gov.in/Forms-PMSBY.aspx',
    lastVerifiedDate: '2026-10-05',
    isActive: true,
    tags: ['social_security', 'insurance', 'accident_cover', 'pension', 'financial_assistance']
  },
  {
    id: 'pm-jeevan-jyoti-bima',
    name: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)',
    hindiName: 'प्रधानमंत्री जीवन ज्योति बीमा योजना (PMJJBY)',
    ministryOrDept: 'Department of Financial Services, Ministry of Finance',
    jurisdiction: 'Central (PAN India)',
    category: 'Social Security',
    benefitSummary: '₹2,00,000 pure term life insurance cover payable to the family/nominee on death due to any cause, at a nominal ₹436 per year premium.',
    benefitAmount: '₹2,00,000 Life Insurance Cover at ₹436 / year',
    briefDescription: 'Government-backed renewable annual life insurance scheme providing financial safety net to families of citizens aged 18 to 50 years.',
    detailedDescription: 'Covers death due to illness, natural causes, or accident after an initial 30-day lien period (accidental death covered from day 1). Renewable every year up to age 55.',
    rules: {
      minAge: 18,
      maxAge: 50,
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Active Savings Bank or Post Office Account',
      'Nominee identification and relationship details'
    ],
    applicationProcedure: [
      'Enroll online via your bank\'s internet/mobile banking portal or visit your nearest bank branch / Post Office.',
      'Submit the PMJJBY Consent-cum-Declaration form with nominee information.',
      'Maintain ₹436 balance for annual auto-debit renewal in May.',
      'Download insurance acknowledgement receipt from bank portal or jansuraksha.gov.in.'
    ],
    officialApplicationUrl: 'https://www.jansuraksha.gov.in',
    sourceUrl: 'https://jansuraksha.gov.in/Forms-PMJJBY.aspx',
    lastVerifiedDate: '2026-10-05',
    isActive: true,
    tags: ['social_security', 'insurance', 'life_insurance', 'financial_assistance']
  },
  {
    id: 'pm-shram-yogi-maandhan',
    name: 'Pradhan Mantri Shram Yogi Maan-dhan (PM-SYM)',
    hindiName: 'प्रधानमंत्री श्रम योगी मान-धन पेंशन योजना (PM-SYM)',
    ministryOrDept: 'Ministry of Labour and Employment, Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Social Security',
    benefitSummary: 'Guaranteed ₹3,000/month lifetime pension from age 60 for unorganized sector workers, with 50% matching government contribution.',
    benefitAmount: '₹3,000 / month guaranteed pension after age 60',
    briefDescription: 'Voluntary contributory pension scheme for unorganized workers (street vendors, construction laborers, rickshaw pullers, domestic helpers, weavers, tailors) earning <= ₹15,000/month.',
    detailedDescription: 'Workers aged 18 to 40 contribute ₹55 to ₹200/month (matched equally by Central Government) until age 60. Must not be covered under EPFO, ESIC, NPS, or be an income tax payer.',
    rules: {
      minAge: 18,
      maxAge: 40,
      maxFamilyIncome: 180000,
      allowedOccupations: [
        'daily_wage_worker',
        'street_vendor',
        'artisan_craftsman',
        'agricultural_labour',
        'self_employed'
      ],
      allowedStates: ['All India']
    },
    requiredDocuments: [
      'Aadhaar Card',
      'Savings Bank Account / Jan Dhan Passbook with IFSC',
      'e-Shram Card (helpful for quick registration)',
      'Active mobile number'
    ],
    applicationProcedure: [
      'Visit nearest Common Service Centre (CSC) or self-register on maandhan.in.',
      'Select "PM-SYM" and complete Aadhaar OTP/biometric verification.',
      'Verify occupation details, monthly income (<= ₹15,000), and nominee info.',
      'Authorize monthly auto-debit and receive your Shram Yogi Pension Card.'
    ],
    officialApplicationUrl: 'https://maandhan.in',
    sourceUrl: 'https://labour.gov.in/pm-sym',
    lastVerifiedDate: '2026-10-10',
    isActive: true,
    tags: ['social_security', 'pension', 'unorganized_worker', 'labour', 'old_age_security']
  },
  {
    id: 'ign-old-age-pension',
    name: 'Indira Gandhi National Old Age Pension Scheme (IGNOAPS)',
    hindiName: 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना (IGNOAPS)',
    ministryOrDept: 'Department of Rural Development (NSAP), Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Social Security',
    benefitSummary: 'Monthly DBT pension for BPL senior citizens (Central share ₹200/month for age 60–79, ₹500/month for 80+, often topped up to ₹1,000–₹3,000/month by States).',
    benefitAmount: '₹200–₹500/month Central Share + State Top-Up Monthly Pension',
    briefDescription: 'Non-contributory social assistance monthly pension under the National Social Assistance Programme (NSAP) for destitute senior citizens aged 60+ from BPL households.',
    detailedDescription: 'Senior citizens require zero contribution. States supplement the Central NSAP amount directly into the beneficiary\'s bank or post office account every month.',
    rules: {
      minAge: 60,
      maxAge: 120,
      hasBplOrRationCard: true,
      allowedStates: ['All India'],
      alternativePathways: [
        {
          minAge: 60,
          maxAge: 120,
          maxFamilyIncome: 150000,
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card (confirming age >= 60 years)',
      'BPL Ration Card / Income Certificate confirming BPL status',
      'Bank / Post Office Savings Passbook (Aadhaar-seeded)',
      'Passport-size photograph'
    ],
    applicationProcedure: [
      'Apply online via UMANG App / State Social Welfare Portal or submit offline form at Gram Panchayat / Urban Municipality / Tehsil Office.',
      'Attach Aadhaar age proof, BPL card, and bank account copy.',
      'Social Welfare Officer / Block Development Officer verifies eligibility.',
      'Once sanctioned under NSAP (nsap.nic.in), monthly pension starts via DBT.'
    ],
    officialApplicationUrl: 'https://nsap.nic.in',
    sourceUrl: 'https://nsap.nic.in/circular.do?method=aboutus',
    lastVerifiedDate: '2026-09-28',
    isActive: true,
    tags: ['social_security', 'pension', 'senior_citizen', 'old_age_security', 'bpl', 'dbt']
  },
  {
    id: 'ign-widow-pension',
    name: 'Indira Gandhi National Widow Pension Scheme (IGNWPS)',
    hindiName: 'इंदिरा गांधी राष्ट्रीय विधवा पेंशन योजना (IGNWPS)',
    ministryOrDept: 'Department of Rural Development (NSAP), Government of India',
    jurisdiction: 'Central (PAN India)',
    category: 'Social Security',
    benefitSummary: 'Monthly DBT pension for BPL widows aged 40–79 years (₹300/month Central share — transitioning to ₹500/month at 80+ — plus substantial State top-ups).',
    benefitAmount: '₹300/month Central Share + State Top-Up Monthly Pension',
    briefDescription: 'Direct monthly social assistance pension under NSAP providing financial dignity and sustenance to widows living below the poverty line.',
    detailedDescription: 'Requires no premium or contribution. Most Indian States add ₹700 to ₹2,200+ monthly top-up on top of the Central Government NSAP pension grant.',
    rules: {
      minAge: 40,
      maxAge: 79,
      allowedGenders: ['female'],
      hasBplOrRationCard: true,
      allowedStates: ['All India'],
      alternativePathways: [
        {
          minAge: 40,
          maxAge: 79,
          allowedGenders: ['female'],
          maxFamilyIncome: 150000,
          allowedStates: ['All India']
        }
      ]
    },
    requiredDocuments: [
      'Aadhaar Card of applicant woman',
      'Husband Death Certificate',
      'BPL Ration Card / Income Certificate',
      'Active Bank / Post Office Account Passbook'
    ],
    applicationProcedure: [
      'Submit application via State Social Welfare Portal, UMANG App, CSC, or Gram Panchayat / Municipal Office.',
      'Attach husband\'s death certificate, BPL card, Aadhaar, and bank passbook.',
      'Block / District Social Welfare Department verifies details.',
      'Sanctioned monthly pension is credited directly into the beneficiary\'s bank account.'
    ],
    officialApplicationUrl: 'https://nsap.nic.in',
    sourceUrl: 'https://nsap.nic.in/circular.do?method=aboutus',
    lastVerifiedDate: '2026-09-28',
    isActive: true,
    tags: ['social_security', 'pension', 'women_child', 'widow_pension', 'bpl', 'dbt']
  }
];

function normalizeSchemeRecord(scheme: GovernmentScheme): GovernmentScheme {
  const governmentLevel =
    scheme.governmentLevel ??
    (scheme.jurisdiction === 'Central (PAN India)'
      ? 'Central'
      : scheme.jurisdiction === 'Union Territory'
        ? 'UT'
        : 'State');

  const applicableStateUt =
    scheme.applicableStateUt ??
    (governmentLevel === 'Central' ? 'All India' : scheme.state ?? null);

  return {
    alternativeNames: null,
    department: null,
    districtApplicability: null,
    targetBeneficiaries: null,
    simplifiedDescription: scheme.briefDescription,
    applicationOpeningDate: null,
    applicationClosingDate: null,
    officialInformationUrl: scheme.sourceUrl || scheme.officialApplicationUrl,
    officialSourceName:
      scheme.officialSourceName ||
      (governmentLevel === 'Central'
        ? 'Official Central Ministry Portal'
        : `Official ${applicableStateUt || 'State/UT'} Government Portal`),
    dataLicense:
      scheme.dataLicense ||
      'Government Open Data / Public Citizen Welfare Portal',
    lastSourceCheckedDate: scheme.lastSourceCheckedDate ?? scheme.lastVerifiedDate,
    lastContentVerificationDate:
      scheme.lastContentVerificationDate ?? scheme.lastVerifiedDate,
    lastSuccessfulSyncDate:
      scheme.lastSuccessfulSyncDate ?? scheme.lastVerifiedDate,
    verificationStatus: scheme.verificationStatus ?? 'Verified',
    schemeOperationalStatus:
      scheme.schemeOperationalStatus ??
      (scheme.isActive ? 'Active' : 'Discontinued'),
    dataVersion: scheme.dataVersion ?? 1,
    otherOfficialReferences: scheme.otherOfficialReferences ?? [
      {
        sourceName: scheme.ministryOrDept,
        sourceUrl: scheme.sourceUrl,
        lastCheckedAt: scheme.lastVerifiedDate
      }
    ],
    changeHistory: scheme.changeHistory ?? [],
    ...scheme,
    governmentLevel,
    applicableStateUt
  };
}

export const OFFICIAL_GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  ...CORE_GOVERNMENT_SCHEMES,
  ...ADDITIONAL_INDIA_SCHEMES
].map(normalizeSchemeRecord);


