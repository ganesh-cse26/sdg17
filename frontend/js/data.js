// SDG 1 to 16 Metadata + Auto-Classification Keywords + Famous Funding & NGO Directory

const SDGS = [
  {num:1,title:'No Poverty',short:'End poverty in all its forms',keys:['poverty','poor','homeless','shelter','destitute','financial','bpl','slum','income','ration','welfare']},
  {num:2,title:'Zero Hunger',short:'End hunger & improve nutrition',keys:['hunger','food','meal','nutrition','starve','farmer','crop','agriculture','grain','kitchen','hungry']},
  {num:3,title:'Good Health & Well-Being',short:'Ensure healthy lives for all',keys:['health','hospital','doctor','medicine','clinic','medical','disease','maternal','blood','mental','vaccine','ambulance']},
  {num:4,title:'Quality Education',short:'Inclusive & equitable education',keys:['education','school','student','teacher','college','book','literacy','tuition','laptop','scholarship','study','library']},
  {num:5,title:'Gender Equality',short:'Empower all women and girls',keys:['women','girl','gender','female','self-help','shg','maternity','menstrual','widow','empower']},
  {num:6,title:'Clean Water & Sanitation',short:'Safe drinking water & hygiene',keys:['water','drinking','borewell','filter','sanitation','toilet','drainage','sewage','hygiene','tap','contaminated']},
  {num:7,title:'Affordable & Clean Energy',short:'Clean, reliable modern energy',keys:['energy','solar','electricity','power','light','biogas','stove','grid','battery','renewable']},
  {num:8,title:'Decent Work & Economic Growth',short:'Jobs, livelihoods & fair work',keys:['job','employment','work','skill','training','wage','tailoring','vocational','livelihood','business','youth']},
  {num:9,title:'Industry, Innovation & Infrastructure',short:'Resilient infrastructure & tech',keys:['road','bridge','internet','wifi','infrastructure','innovation','tech','transport','digital','assistive']},
  {num:10,title:'Reduced Inequalities',short:'Inclusion for disabled & marginalized',keys:['disability','disabled','wheelchair','migrant','elderly','senior','orphan','minority','inclusion','accessibility']},
  {num:11,title:'Sustainable Cities & Communities',short:'Safe, clean, resilient neighborhoods',keys:['housing','waste','garbage','traffic','park','urban','community','slum','municipal','civic']},
  {num:12,title:'Responsible Consumption & Production',short:'Recycling & zero-waste habits',keys:['recycle','plastic','compost','e-waste','reuse','zero waste','packaging','sustainability']},
  {num:13,title:'Climate Action',short:'Combat climate change & disasters',keys:['climate','flood','drought','heatwave','disaster','cyclone','storm','carbon','warming','relief']},
  {num:14,title:'Life Below Water',short:'Protect rivers, lakes & oceans',keys:['ocean','sea','marine','fish','lake','pond','coastal','beach','mangrove','river']},
  {num:15,title:'Life on Land',short:'Protect forests, trees & wildlife',keys:['forest','tree','sapling','plantation','wildlife','soil','land','animal','stray','greenery']},
  {num:16,title:'Peace, Justice & Strong Institutions',short:'Legal aid, rights & safe society',keys:['legal','justice','police','rights','law','crime','corruption','document','aadhaar','mediation','safety']}
];

const FAMOUS_ORGS = [
  {name:'Tata Trusts',role:'Famous Indian Philanthropic Donor & NGO Partner',sdgs:[1,2,3,4,6,8],support:'Grants: ₹5,00,000 – ₹50,00,000',phone:'+91 22 6665 8282',web:'https://www.tatatrusts.org',desc:'Supports rural livelihoods, clean drinking water, healthcare, nutrition, and education across India.'},
  {name:'Bill & Melinda Gates Foundation',role:'Global Funding Organization',sdgs:[1,2,3,4,5,6],support:'Program Grants: ₹25,00,000+',phone:'+91 11 4713 8800',web:'https://www.gatesfoundation.org',desc:'Global health, sanitation, agricultural innovation, poverty reduction, and women empowerment.'},
  {name:'UNDP (United Nations Development Programme)',role:'UN Development Organization',sdgs:[1,6,7,8,13,16],support:'Community Grants: ₹4,00,000 – ₹40,00,000',phone:'+91 11 4653 2333',web:'https://www.undp.org',desc:'Partners with governments, NGOs, and communities on climate resilience and all SDGs.'},
  {name:'GEF Small Grants Programme (UNDP)',role:'Grassroots Environmental Donor',sdgs:[6,13,14,15],support:'Grassroots Grants: Up to ₹40,00,000',phone:'+91 11 2462 8877',web:'https://sgp.undp.org',desc:'Provides direct financial and technical support to local NGOs and community-based organizations.'},
  {name:'Ford Foundation',role:'Global Social Justice Donor',sdgs:[1,5,10,16],support:'Social Justice Grants: ₹15,00,000+',phone:'+91 11 4710 5300',web:'https://www.fordfoundation.org',desc:'Funds civic engagement, human rights, economic fairness, and inclusive governance.'},
  {name:'The Rockefeller Foundation',role:'Global Impact Foundation',sdgs:[2,3,7,13],support:'Clean Energy & Food Grants: ₹20,00,000+',phone:'+1 212 869 8500',web:'https://www.rockefellerfoundation.org',desc:'Advances renewable rural micro-grids, food security, and climate-resilient health systems.'},
  {name:'Goonj',role:'Famous Indian Grassroots NGO',sdgs:[1,2,5,11,13],support:'Disaster & Rural Material Support',phone:'+91 11 2697 2351',web:'https://goonj.org',desc:'Turns urban surplus into rural development tools, disaster relief, and menstrual dignity initiatives.'},
  {name:'Smile Foundation',role:'Famous Indian NGO',sdgs:[3,4,5,8],support:'Education & Healthcare Programs',phone:'+91 11 4312 3700',web:'https://www.smilefoundationindia.org',desc:'Empowers underprivileged children and youth through education, mobile healthcare, and skilling.'},
  {name:'The Akshaya Patra Foundation',role:'Famous Indian Food Security NGO',sdgs:[2,4],support:'Mid-Day School Meal Partnerships',phone:'+91 80 3014 3400',web:'https://www.akshayapatra.org',desc:'Eliminates classroom hunger by delivering nutritious meals to government school children.'},
  {name:'UNICEF India',role:'UN Child Rights & Innovation Organization',sdgs:[3,4,5,6,10],support:'Youth & Child Welfare Grants',phone:'+91 11 2469 0401',web:'https://www.unicef.org/india',desc:'Protects child health, nutrition, clean school water, and inclusive digital education.'},
  {name:'Wellcome Trust',role:'Global Health Funding Organization',sdgs:[3,13],support:'Health & Climate Research Grants',phone:'+44 20 7611 8888',web:'https://wellcome.org',desc:'Supports infectious disease solutions, mental health programs, and climate-health research.'},
  {name:'GiveIndia',role:'India CSR & Crowdfunding Platform',sdgs:[1,2,3,4,5,8],support:'Verified NGO Campaigns (₹10,000+)',phone:'+91 80 4568 5000',web:'https://www.giveindia.org',desc:'Connects individual donors and corporate CSR funds with verified grassroots Indian NGOs.'}
];

const SEED_DATA = {
  users:[
    {id:'u_pub',name:'Ananya Krishnan',role:'public',email:'public@juntos.org',phone:'+91 98765 43210',city:'Coimbatore, Tamil Nadu',pass:'1234'},
    {id:'u_vol',name:'Karthik Subramanian',role:'volunteer',email:'volunteer@juntos.org',phone:'+91 98400 11223',city:'Chennai, Tamil Nadu',pass:'1234'},
    {id:'u_don',name:'Priya Deshmukh',role:'donor',email:'donor@juntos.org',phone:'+91 99000 55443',city:'Pune, Maharashtra',pass:'1234'},
    {id:'u_org',name:'Aravind CSR Foundation',role:'organization',email:'org@juntos.org',phone:'+91 98200 77665',city:'Bengaluru, Karnataka',pass:'1234'},
    {id:'u_ngo',name:'HopeBridge NGO',role:'ngo',email:'ngo@juntos.org',phone:'+91 98111 22334',city:'Madurai, Tamil Nadu',pass:'1234'}
  ],
  problems:[
    {
      id:'p1',title:'Clean Drinking Water RO Unit for Pollachi Rural School',sdg:6,
      support:'Funding (₹)',amountNeeded:120000,amountRaised:65000,
      organizer:'Ananya Krishnan',ownerId:'u_pub',location:'Pollachi, Coimbatore',
      whatsapp:'+91 98765 43210',email:'ananya@community.org',
      description:'380 school children face unsafe borewell water. Seeking ₹1,20,000 for solar RO filtration and 2 water-testing volunteers.',
      status:'In Action',adoptedBy:'HopeBridge NGO',volunteers:['Karthik Subramanian'],date:'2026-12-12'
    },
    {
      id:'p2',title:'Evening Digital Literacy & Laptop Lab for First-Gen Students',sdg:4,
      support:'Volunteers & Experts',amountNeeded:75000,amountRaised:30000,
      organizer:'Ramesh Babu',ownerId:'u_pub',location:'Madurai, Tamil Nadu',
      whatsapp:'+91 97890 33112',email:'ramesh@madurailib.org',
      description:'Need volunteer teachers in coding & spoken English plus ₹75,000 for 4 refurbished laptops and Wi-Fi setup.',
      status:'Open',adoptedBy:'',volunteers:[],date:'2026-12-14'
    },
    {
      id:'p3',title:'Mobile Maternal Health & Anemia Screening Camp',sdg:3,
      support:'NGO Partnership',amountNeeded:150000,amountRaised:90000,
      organizer:'Lakshmi SHG',ownerId:'u_pub',location:'Salem, Tamil Nadu',
      whatsapp:'+91 96770 44556',email:'lakshmi@salemcare.org',
      description:'Weekly mobile medical checkups and iron supplements across 6 rural hamlets. Looking for doctors, nurses, and NGO partners.',
      status:'In Action',adoptedBy:'HopeBridge NGO',volunteers:['Dr. Meera Nair'],date:'2026-12-15'
    },
    {
      id:'p4',title:'Community Surplus Food Recovery & Zero-Hunger Kitchen',sdg:2,
      support:'Organization / CSR Support',amountNeeded:95000,amountRaised:95000,
      organizer:'Nadia Rahman',ownerId:'u_pub',location:'Kochi, Kerala',
      whatsapp:'+91 94470 88221',email:'meals@coastcare.org',
      description:'Collecting hygienic surplus food from hostels and events to serve 300 daily-wage families every evening.',
      status:'Resolved',adoptedBy:'CoastCare NGO',volunteers:['Karthik Subramanian'],date:'2026-12-10'
    }
  ],
  directory:[
    {id:'v1',role:'Volunteer',name:'Karthik Subramanian',sdg:4,skill:'STEM Tutoring & Community Coordination',city:'Chennai',whatsapp:'+91 98400 11223',phone:'+91 98400 11223',web:''},
    {id:'v2',role:'Volunteer',name:'Meera Sundaram',sdg:6,skill:'Water Testing & Rural Field Support',city:'Coimbatore',whatsapp:'+91 98765 10203',phone:'+91 98765 10203',web:''},
    {id:'v3',role:'Volunteer',name:'Arjun Verma',sdg:13,skill:'Lake Cleanup & Tree Plantation Drives',city:'Bengaluru',whatsapp:'+91 97410 44551',phone:'+91 97410 44551',web:''},
    {id:'e1',role:'Expert',name:'Dr. Meera Nair',sdg:3,skill:'Public Health Physician & Maternal Care Advisor',city:'Kochi / Remote',whatsapp:'+91 94460 22119',phone:'+91 94460 22119',web:''},
    {id:'e2',role:'Expert',name:'Rohan Kulkarni',sdg:7,skill:'Solar Micro-Grid & Clean Energy Engineer',city:'Pune / Remote',whatsapp:'+91 97654 22110',phone:'+91 97654 22110',web:''},
    {id:'e3',role:'Expert',name:'Adv. Kavitha Rao',sdg:16,skill:'Pro-Bono Legal Aid & Citizen Rights Specialist',city:'Hyderabad / Remote',whatsapp:'+91 98490 66778',phone:'+91 98490 66778',web:''},
    {id:'d1',role:'Donor',name:'Priya Deshmukh Impact Fund',sdg:1,skill:'Micro-Grants: ₹25,000 – ₹2,50,000',city:'Pune / Pan-India',whatsapp:'+91 99000 55443',phone:'+91 99000 55443',web:'https://www.giveindia.org'},
    {id:'d2',role:'Donor',name:'Tata Trusts Grants Desk',sdg:6,skill:'Community Grants: ₹5,00,000+',city:'Mumbai / Pan-India',whatsapp:'+91 98201 88990',phone:'+91 22 6665 8282',web:'https://www.tatatrusts.org'},
    {id:'d3',role:'Donor',name:'Gates Foundation India',sdg:3,skill:'Health & Sanitation Grants (₹25,00,000+)',city:'New Delhi / Global',whatsapp:'+91 98100 44332',phone:'+91 11 4713 8800',web:'https://www.gatesfoundation.org'},
    {id:'n1',role:'NGO',name:'HopeBridge NGO',sdg:3,skill:'Field Healthcare, Education & Water Projects',city:'Madurai & Bengaluru',whatsapp:'+91 98111 22334',phone:'+91 98111 22334',web:'https://www.smilefoundationindia.org'},
    {id:'n2',role:'NGO',name:'Goonj Partner Network',sdg:1,skill:'Rural Material Aid & Disaster Relief',city:'New Delhi / Pan-India',whatsapp:'+91 98110 23510',phone:'+91 11 2697 2351',web:'https://goonj.org'},
    {id:'n3',role:'NGO',name:'Aravind CSR & Civic Org',sdg:8,skill:'Corporate CSR Sponsorship (₹1,00,000+)',city:'Bengaluru',whatsapp:'+91 98200 77665',phone:'+91 98200 77665',web:'https://www.undp.org'}
  ],
  actions:[
    {id:'a1',problemId:'p1',problemTitle:'Clean Drinking Water RO Unit for Pollachi Rural School',by:'Priya Deshmukh',role:'donor',rupees:65000,note:'Funded first 50% milestone for RO unit.',date:'2026-12-13'}
  ],
  inquiries:[]
};
