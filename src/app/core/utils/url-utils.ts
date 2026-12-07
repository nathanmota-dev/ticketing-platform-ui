/** True for the path itself and every page under it, query and fragment aside. */
export function FIsUnder(VUrl: string, VPrefix: string): boolean {
  const VPath = VUrl.split(/[?#]/)[0];
  return VPath === VPrefix || VPath.startsWith(VPrefix + '/');
}
