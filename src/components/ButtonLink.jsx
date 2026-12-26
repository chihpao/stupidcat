import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

function ButtonLink({ to, children }) {
  return (
    <Link to={to}>
      <button className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors">
        {children}
      </button>
    </Link>
  );
}

ButtonLink.propTypes = {
  to: PropTypes.oneOfType([PropTypes.string, PropTypes.object]).isRequired,
  children: PropTypes.node,
};

export default ButtonLink;