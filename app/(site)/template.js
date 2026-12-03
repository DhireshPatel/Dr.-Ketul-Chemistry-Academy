// A template re-mounts on every navigation, which replays the fade + blur entrance (see styles/loading.css).
export default function SiteTemplate({ children }) {
  return <div className="page-transition">{children}</div>;
}
