import { Link } from "react-router-dom";
import "./Footer.css";
import { assets } from "../../assets/frontend_assets/assets";
import Logo from "../Logo/Logo";
import Icon from "../Icon/Icon";

const Footer = () => (
  <footer className="footer" id="footer">
    <div className="container">
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo size={26} className="footer-logo" />
          <p>
            HungerHub brings your favourite dishes from our kitchen to your door — fresh, fast and made with care.
          </p>
          <div className="footer-social">
            <a href="#" aria-label="Facebook">
              <img src={assets.facebook_icon} alt="" />
            </a>
            <a href="#" aria-label="Twitter">
              <img src={assets.twitter_icon} alt="" />
            </a>
            <a href="#" aria-label="LinkedIn">
              <img src={assets.linkedin_icon} alt="" />
            </a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/menu">Full menu</Link></li>
            <li><Link to="/cart">Cart</Link></li>
            <li><Link to="/myorders">Track order</Link></li>
          </ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="#">About us</a></li>
            <li><a href="#">Delivery areas</a></li>
            <li><a href="#">Privacy policy</a></li>
            <li><a href="#">Terms of use</a></li>
          </ul>
        </div>
        <div>
          <h4>Get in touch</h4>
          <ul className="footer-contact">
            <li><Icon name="phone" size={16} /> +92-308-4900522</li>
            <li><Icon name="mail" size={16} /> contact@hungerhub.com</li>
            <li><Icon name="clock" size={16} /> Open daily, 10am – 11pm</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} HungerHub — All rights reserved.</p>
        <p>Made with ♥ for food lovers</p>
      </div>
    </div>
  </footer>
);

export default Footer;
