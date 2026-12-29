import { Link } from "react-router-dom";
import Logo from "../../components/Logo/Logo";
import Icon from "../../components/Icon/Icon";
import { useStore } from "../../context/store";
import "./NotFound.css";

const NotFound = () => {
  const { isAuthed } = useStore();
  return (
    <div className="notfound">
      <Logo size={24} className="notfound-logo" />
      <div className="notfound-code">404</div>
      <h1>This page went off the menu</h1>
      <p className="muted">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
      <Link to={isAuthed ? "/dashboard" : "/"} className="btn btn-primary">
        <Icon name="home" size={18} /> {isAuthed ? "Back to dashboard" : "Go to sign in"}
      </Link>
    </div>
  );
};

export default NotFound;
