import { useEffect, useState } from "react";
import { get } from "../api";

type Options = {
  google: boolean;
  pendingName?: string;
  pendingVerified?: boolean;
  signupClosed?: boolean;
  firstAccount: boolean;
};

export function useAuthOptions() {
  const [options, setOptions] = useState<Options>();
  useEffect(() => {
    get<Options>("/api/auth/options").then(setOptions, () =>
      setOptions({ google: false, firstAccount: false }),
    );
  }, []);
  return options;
}

export function ContinueGoogle() {
  return (
    <div className="google-choice">
      <a className="btn lg" href="/auth/google/start">
        Continue with Google
      </a>
      <span>or use a username and password</span>
    </div>
  );
}
