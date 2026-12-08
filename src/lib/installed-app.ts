export function isInstalledApp(standaloneDisplay: boolean, iosStandalone?: boolean): boolean {
  return standaloneDisplay || iosStandalone === true;
}
