import Icon from "../Icon/Icon";

const EmptyState = ({ icon = "package", title, children, action }) => (
  <div className="empty">
    <div className="empty-icon">
      <Icon name={icon} size={36} />
    </div>
    <h3>{title}</h3>
    {children && <p>{children}</p>}
    {action}
  </div>
);

export default EmptyState;
