import type { ReactNode } from "react";
import InstallRustButton from "./InstallRustButton";
import InstallRustClientView from "./InstallRustClientView";

function InstallRustClient({
  children,
  haveRustDisplay = false,
}: {
  children: ReactNode;
  haveRustDisplay?: boolean;
}) {
  return <InstallRustClientView haveRustDisplay={haveRustDisplay}>{children}</InstallRustClientView>;
}

InstallRustClient.Install = InstallRustButton;

export default InstallRustClient;
