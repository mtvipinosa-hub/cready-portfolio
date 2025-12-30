 // --- EMAILJS CONFIGURATION ---
    (function() {
        // !!! PASTE YOUR PUBLIC KEY HERE !!!
        emailjs.init("STqOu1PuFA3BEQBWi"); 
    })();

    document.getElementById('contact-form').addEventListener('submit', function(event) {
        event.preventDefault(); 
        const btn = document.getElementById('submit-btn');
        const spinner = document.getElementById('loading-spinner');
           btn.style.backgroundColor = "grey";
        btn.querySelector('span').innerText = "Sending...";
        spinner.style.display = 'block';
        btn.disabled = true;

        // !!! PASTE YOUR KEYS HERE !!!
        const serviceID = 'service_bay7bng'; 
        const templateID = 'template_vu8y6d2'; 

        emailjs.sendForm(serviceID, templateID, this)
            .then(() => {
                btn.querySelector('span').innerText = "Message Sent!";
                spinner.style.display = 'none';
                btn.style.backgroundColor = "#22c55e"; 
                document.getElementById('contact-form').reset();
                setTimeout(() => {
                    btn.disabled = false;
                    btn.querySelector('span').innerText = "Send Message";
                    // Reset to theme color
                    btn.style.backgroundColor = ""; 
                    btn.classList.add("bg-accent");
                }, 3000);
            }, (err) => {
                btn.querySelector('span').innerText = "Failed. Try Again.";
                spinner.style.display = 'none';
                btn.style.backgroundColor = "red"; 
                btn.disabled = false;
                alert("Error: " + JSON.stringify(err));
            });

    });

