/**
 * Round anything fetched when it's opened. With no connection, or after a deploy moved the file, the
 * fetch fails, and without this the whole app would go blank with no way back on a phone.
 */
import { Component, type ReactNode } from "react";

export class Trouble extends Component<
  {
    children: ReactNode;
    className?: string;
    button?: string;
    /** For a page with no way out of its own. */
    back?: boolean;
    /** Shown in its place when it's a small part of a page: no fuss. */
    instead?: ReactNode;
    /** Where this is: somewhere else gets a fresh try. */
    at?: string;
  },
  { broke: boolean }
> {
  override state = { broke: false };
  static getDerivedStateFromError() {
    return { broke: true };
  }
  override componentDidUpdate(was: { at?: string }) {
    if (this.state.broke && was.at !== this.props.at) this.setState({ broke: false });
  }
  override render() {
    if (!this.state.broke) return this.props.children;
    if (this.props.instead !== undefined) return this.props.instead;
    const { className = "waiting", button = "btn", back } = this.props;
    return (
      <div className={className} role="alert">
        <p>
          {navigator.onLine === false
            ? "You're offline, so that didn't load."
            : "That didn't load."}
        </p>
        <button type="button" className={button} onClick={() => location.reload()}>
          Try again
        </button>
        {back && (
          <button type="button" className={button} onClick={() => history.back()}>
            Go back
          </button>
        )}
      </div>
    );
  }
}
