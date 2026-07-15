document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // -------------------------------------------------------------
    // Theme Manager (Light / Dark Mode Toggle)
    // -------------------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    // Check saved theme or default to dark
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
    } else {
        body.classList.remove('light-theme');
    }

    themeToggleBtn.addEventListener('click', () => {
        body.classList.toggle('light-theme');
        const currentTheme = body.classList.contains('light-theme') ? 'light' : 'dark';
        localStorage.setItem('theme', currentTheme);
        
        // Re-draw or adjust colors on canvas if running
        adjustCanvasColors();
    });

    // -------------------------------------------------------------
    // Mobile Navigation Hamburger Menu
    // -------------------------------------------------------------
    const hamburger = document.getElementById('hamburger-menu');
    const navLinks = document.getElementById('nav-links');
    const links = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    links.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    // Close mobile menu if clicked outside
    document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        }
    });

    // -------------------------------------------------------------
    // Navbar Scroll Styles
    // -------------------------------------------------------------
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // -------------------------------------------------------------
    // Interactive Canvas Background (Cyber Grid & Floating Nodes)
    // -------------------------------------------------------------
    const canvas = document.getElementById('cyber-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    let particleCount = 60;
    let maxDistance = 120;
    let colorTheme = {
        node: 'rgba(6, 182, 212, 0.4)', // cyan
        line: 'rgba(59, 130, 246, 0.08)', // blue
        mouseLine: 'rgba(6, 182, 212, 0.2)'
    };

    function adjustCanvasColors() {
        if (body.classList.contains('light-theme')) {
            colorTheme.node = 'rgba(8, 145, 178, 0.25)'; // darker cyan
            colorTheme.line = 'rgba(37, 99, 235, 0.06)'; // darker blue
            colorTheme.mouseLine = 'rgba(8, 145, 178, 0.15)';
        } else {
            colorTheme.node = 'rgba(6, 182, 212, 0.35)'; // cyan
            colorTheme.line = 'rgba(59, 130, 246, 0.08)'; // blue
            colorTheme.mouseLine = 'rgba(6, 182, 212, 0.25)';
        }
    }
    adjustCanvasColors();

    const mouse = {
        x: null,
        y: null,
        radius: 180
    };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // Scale particle count based on screen width
        if (window.innerWidth < 768) {
            particleCount = 25;
            maxDistance = 80;
        } else {
            particleCount = 65;
            maxDistance = 130;
        }
        initParticles();
    }

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce back on border hit
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Mouse interact push (subtle attraction/repulsion)
            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    // Attract slightly
                    this.x += (dx / dist) * force * 0.5;
                    this.y += (dy / dist) * force * 0.5;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = colorTheme.node;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDistance) {
                    // Line opacity decreases as distance increases
                    let opacity = 1 - (dist / maxDistance);
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    
                    // Style line
                    ctx.strokeStyle = colorTheme.line.replace('0.08', (opacity * 0.08).toString())
                                                    .replace('0.06', (opacity * 0.06).toString());
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }

            // Draw line to mouse
            if (mouse.x != null && mouse.y != null) {
                let dx = particles[i].x - mouse.x;
                let dy = particles[i].y - mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    let opacity = 1 - (dist / mouse.radius);
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = colorTheme.mouseLine.replace('0.25', (opacity * 0.15).toString())
                                                          .replace('0.15', (opacity * 0.1).toString());
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        connectParticles();
        
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate();

    // -------------------------------------------------------------
    // Terminal Typing Simulation (Hero Terminal)
    // -------------------------------------------------------------
    const terminalBody = document.getElementById('terminal-body');
    const logLines = [
        { type: 'cmd', text: 'init_handshake --peer mohamed_osama' },
        { type: 'output', text: '<span class="sec-cyan">[SYSTEM]</span> Establishing secure socket layer...' },
        { type: 'output', text: '<span class="sec-cyan">[SYSTEM]</span> Tunnel established via BNU-Node-East.' },
        { type: 'output', text: '<span class="sec-cyan">[SYSTEM]</span> Querying BNU Central Academic Database...' },
        { type: 'output', text: '<span class="sec-green">[OK]</span> Enrollment verification successful.' },
        { type: 'output', text: '  - Institution: Benha National University' },
        { type: 'output', text: '  - Program: Computer Science Student' },
        { type: 'output', text: '  - Graduation Year: 2028 (Grade: Very Good)' },
        { type: 'output', text: '<span class="sec-cyan">[SYSTEM]</span> Loading terminal shell profile...' },
        { type: 'output', text: '  - Core Modules: C++, Python, SQL Databases, CCNA Labs' },
        { type: 'output', text: '  - Focus Fields: Cryptography, Linux SysOps, Pentesting Basics' },
        { type: 'output', text: '<span class="sec-green">[ONLINE]</span> System state secure. User mohamed_osama initialized.' }
    ];

    let currentLineIndex = 0;
    
    function typeTerminalLine() {
        if (currentLineIndex >= logLines.length) {
            // Append static blinking cursor line at the end
            const cursorLine = document.createElement('div');
            cursorLine.className = 'terminal-line cmd';
            cursorLine.innerHTML = `<span class="prompt-user">osama@qaha-sec</span>:<span class="prompt-dir">~</span>$ <span class="obj-cursor"></span>`;
            terminalBody.appendChild(cursorLine);
            return;
        }

        const lineData = logLines[currentLineIndex];
        const lineElement = document.createElement('div');
        
        if (lineData.type === 'cmd') {
            lineElement.className = 'terminal-line cmd';
            // Typing text character-by-character
            let charIndex = 0;
            const typedText = document.createElement('span');
            lineElement.appendChild(typedText);
            terminalBody.appendChild(lineElement);
            
            function typeChar() {
                if (charIndex < lineData.text.length) {
                    typedText.textContent += lineData.text.charAt(charIndex);
                    charIndex++;
                    setTimeout(typeChar, 35);
                } else {
                    currentLineIndex++;
                    setTimeout(typeTerminalLine, 400);
                }
                // Scroll down
                terminalBody.scrollTop = terminalBody.scrollHeight;
            }
            typeChar();
        } else {
            lineElement.className = 'terminal-line terminal-output';
            lineElement.innerHTML = lineData.text;
            terminalBody.appendChild(lineElement);
            currentLineIndex++;
            // Scroll down
            terminalBody.scrollTop = terminalBody.scrollHeight;
            setTimeout(typeTerminalLine, 180);
        }
    }

    // Start typing after short delay
    setTimeout(typeTerminalLine, 800);

    // -------------------------------------------------------------
    // Scroll Reveal (Fade/Slide up sections on scroll)
    // -------------------------------------------------------------
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered animation delay to elements visible at same time
                const delay = (index % 3) * 100;
                setTimeout(() => {
                    entry.target.classList.add('active');
                }, delay);
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        threshold: 0.08, // trigger when 8% is visible
        rootMargin: '0px 0px -50px 0px' // offset bottom threshold slightly
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // -------------------------------------------------------------
    // Scroll Spy (Highlight active nav link based on scroll section)
    // -------------------------------------------------------------
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120; // offset navbar
            const sectionId = current.getAttribute('id');
            
            const targetNav = document.querySelector(`.nav-links a[href*=${sectionId}]`);
            if (targetNav) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
                    targetNav.classList.add('active');
                }
            }
        });
    });

    // -------------------------------------------------------------
    // Back to Top Button
    // -------------------------------------------------------------
    const backToTopBtn = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTopBtn.style.opacity = '1';
            backToTopBtn.style.pointerEvents = 'auto';
        } else {
            backToTopBtn.style.opacity = '0';
            backToTopBtn.style.pointerEvents = 'none';
        }
    });

    // Smooth scroll configuration
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                window.scrollTo({
                    top: targetSection.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // -------------------------------------------------------------
    // Form Validator & Simulated Submission
    // -------------------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nameVal = document.getElementById('name').value.trim();
        const emailVal = document.getElementById('email').value.trim();
        const subjectVal = document.getElementById('subject').value.trim();
        const msgVal = document.getElementById('message').value.trim();
        
        feedback.classList.remove('success', 'error', 'hidden');
        feedback.textContent = 'Processing payload. Sending encryption handshake...';

        // Simple validation check
        if (!nameVal || !emailVal || !subjectVal || !msgVal) {
            feedback.classList.add('error');
            feedback.textContent = 'Error: All fields are required in this system transaction.';
            return;
        }

        // Simulate network transmit
        setTimeout(() => {
            feedback.classList.add('success');
            feedback.innerHTML = `<i data-lucide="shield-check" style="display:inline-block; width:16px; height:16px; vertical-align:middle; margin-right:4px;"></i> Secure handshake complete! Payload delivered. Thanks, ${nameVal}.`;
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
            contactForm.reset();
        }, 1500);
    });
});
