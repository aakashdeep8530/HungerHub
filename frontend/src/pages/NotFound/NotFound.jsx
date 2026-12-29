import { Link } from "react-router-dom";
import Icon from "../../components/Icon/Icon";

const NotFound = () => (
  <div className="container page">
    <div className="empty">
      <div className="empty-icon">
        <Icon name="search" size={36} />
      </div>
      <h3>Page not found</h3>
      <p>The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  </div>
);

export default NotFound;
