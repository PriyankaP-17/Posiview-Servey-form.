const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxj8deG1t8igtnfhUDbSxjzbgC73P2GyIFfizVSuzRJDawp6r900-QuMpHBy_Zwy9y_/exec'; // Replace with your deployed Apps Script URL

const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const startBtn = document.getElementById('start-btn');
const questionContainer = document.getElementById('question-container');
const progressDots = document.getElementById('progress-dots');

let currentQuestionIndex = 0;
let answers = {};
let userName = '';
let userOrg = '';
let userEmail = '';
let userDesignation = '';

const questions = [
  { name: 'priority', text: '1. What is your organization’s top priority in Learning & Development?', options: ['Employee upskilling and reskilling','Leadership development','Compliance and mandatory training','Driving employee engagement','Measuring ROI of training'] },
  { name: 'challenge', text: '2. What is the biggest challenge you face in implementing L&D programs?', options: ['Limited budgets','Low learner engagement','Measuring impact and ROI','Lack of management support','Scalability across workforce'] },
  { name: 'delivery', text: '3. How does your organization currently deliver most of its training?', options: ['Classroom / Instructor-led sessions','eLearning modules (SCORM, LMS-based)','Virtual Instructor-Led Training (VILT)','Blended (mix of online + offline)','On-the-job learning / mentoring'] },
  { name: 'skills', text: '4. Which skill areas are most critical for your employees over the next 2–3 years?', options: ['Digital & technology skills','Leadership & people management','Soft skills (communication, collaboration)','Industry-specific technical skills','Compliance & regulatory knowledge'] },
  { name: 'measure', text: '5. How do you currently measure the success of your L&D initiatives?', options: ['Completion rates','Learner feedback','Post-training assessments','On-the-job performance improvement','Business outcomes / ROI'] },
  { name: 'explore', text: '6. Would you be open to exploring new learning solutions to strengthen your L&D strategy?', options: ['Yes, definitely','Maybe, depending on need','Not at the moment'] },
  { name: 'technology', text: '7. What role does technology play in your current L&D strategy?', options: ['Minimal – mostly traditional methods','Moderate – blended with digital tools','Significant – we rely heavily on digital solutions','Transformational – digital-first approach'] },
  { name: 'growth', text: '8. What is the biggest driver of organizational growth in your view?', options: ['Continuous employee upskilling','Strong leadership pipeline','Employee engagement & retention','Innovation & adaptability','Customer focus'] },
  { name: 'personalization', text: '9. How important is personalization of learning in your organization?', options: ['We’re beginning to explore it','We are gradually adopting it','It’s a growing priority for us','It’s already a key part of our L&D strategy'] },
  { name: 'future_confidence', text: '10. How confident are you about your workforce adapting to future workplace challenges (AI, automation, hybrid work, etc.)?', options: ['Still building confidence','Moderately confident','Very confident','Extremely confident'] }
];

// Start survey
startBtn.addEventListener('click', () => {
  const nameInput = document.getElementById('name').value.trim();
  const orgInput = document.getElementById('organization').value.trim();
  const emailInput = document.getElementById('email').value.trim();
  const designationInput = document.getElementById('designation').value.trim();

  if(!nameInput || !orgInput || !emailInput || !designationInput){
    alert('Please fill in all required fields: Name, Organization, Email, Designation.');
    return;
  }

  // Simple email validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!emailPattern.test(emailInput)){
    alert('Please enter a valid email address.');
    return;
  }

  userName = nameInput;
  userOrg = orgInput;
  userEmail = emailInput;
  userDesignation = designationInput;

  step1.style.display = 'none';
  step2.style.display = 'block';
  showQuestion();
});

// Show question
function updateProgressDots(){
  progressDots.innerHTML = '';
  for(let i=0;i<questions.length;i++){
    const dot = document.createElement('span');
    if(i < currentQuestionIndex){
      dot.classList.add('completed');
    } else if(i === currentQuestionIndex){
      dot.classList.add('active');
    }
    progressDots.appendChild(dot);
  }
}

function showQuestion(){
  questionContainer.innerHTML = '';
  updateProgressDots();

  if(currentQuestionIndex < questions.length){
    const q = questions[currentQuestionIndex];
    const qLabel = document.createElement('label');
    qLabel.textContent = q.text;
    questionContainer.appendChild(qLabel);

    const radioGroup = document.createElement('div');
    radioGroup.className = 'radio-group';
    q.options.forEach(opt => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = q.name;
      input.value = opt;
      input.required = true;
      label.appendChild(input);
      label.appendChild(document.createTextNode(opt));
      radioGroup.appendChild(label);
    });
    questionContainer.appendChild(radioGroup);

    const nextBtn = document.createElement('button');
    nextBtn.textContent = currentQuestionIndex === questions.length -1 ? 'Submit' : 'Next';
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => {
      const selected = document.querySelector(`input[name="${q.name}"]:checked`);
      if(!selected){
        alert('Please select an option.');
        return;
      }
      answers[q.name] = selected.value;
      currentQuestionIndex++;
      if(currentQuestionIndex < questions.length){
        showQuestion();
      } else {
        submitForm();
      }
    });
    questionContainer.appendChild(nextBtn);
  }
}

// Submit
function submitForm(){
  const payload = {
    name: userName,
    organization: userOrg,
    email: userEmail,
    designation: userDesignation,
    ...answers
  };
  
  fetch(GOOGLE_SCRIPT_URL, {
    method:'POST',
    mode:'no-cors',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  }).then(()=>{
    document.getElementById('thank-you-overlay').style.display='flex';
    step2.style.display='none';
  }).catch(err=>{
    alert('Network error. Could not submit.');
    step2.style.display='block';
  });
}

// Close overlay
document.getElementById('close-overlay').addEventListener('click', () => {
  document.getElementById('thank-you-overlay').style.display = 'none';
  location.reload();
});
