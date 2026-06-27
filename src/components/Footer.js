import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">

        <div>
          <h2>Food</h2>
        </div>

        <div>
          <h3>Company</h3>
          <p>About</p>
          <p>Careers</p>
          <p>Team</p>
          <p>Food One</p>
          <p>Food Instant</p>
          <p>Food Genie</p>
        </div>

        <div>
          <h3>Contact us</h3>
          <p>Help & Support</p>
          <p>Partner with us</p>
          <p>Ride with us</p>

          <h3 className="legal">Legal</h3>
          <p>Terms & Conditions</p>
          <p>Cookie Policy</p>
          <p>Privacy Policy</p>
          <p>Investor Relations</p>
        </div>

        <div>
          <h3>We deliver to:</h3>
          <p>Bangalore</p>
          <p>Gurgaon</p>
          <p>Hyderabad</p>
          <p>Delhi</p>
          <p>Mumbai</p>
          <p>Pune</p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;