import type { ReactNode } from "react";
import InstallRustButton from "./InstallRustButton";
import InstallRustClientView from "./InstallRustClientView";

function InstallGitClient({
  children,
  haveGitDisplay = false,
}: {
  children: ReactNode;
  haveGitDisplay?: boolean;
}) {
  return <InstallRustClientView haveRustDisplay={haveGitDisplay} app="git">{children}</InstallRustClientView>;
}

function Install(props: React.ComponentProps<typeof InstallRustButton>) {
  return <InstallRustButton {...props} app="git" />;
}

InstallGitClient.Install = Install;

export default InstallGitClient;
