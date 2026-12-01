import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  AtIcon,
  BarcodeIcon,
  BuildingsIcon,
  CheckCircleIcon,
  CircleIcon,
  EyeIcon,
  FilePlusIcon,
  FileTextIcon,
  FlaskIcon,
  FolderSimplePlusIcon,
  HospitalIcon,
  IdentificationBadgeIcon,
  PillIcon,
  PlusIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  StethoscopeIcon,
  TrashIcon,
  TrayIcon,
  UserIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react/dist/ssr";

const ICONS = {
  records: FolderSimplePlusIcon,
  consent: ShieldCheckIcon,
  eye: EyeIcon,
  upload: FilePlusIcon,
  code: BarcodeIcon,
  address: AtIcon,
  patient: UserIcon,
  doctor: StethoscopeIcon,
  hospital: HospitalIcon,
  institutions: BuildingsIcon,
  pharmacy: PillIcon,
  lab: FlaskIcon,
  admin: SlidersHorizontalIcon,
  staff: IdentificationBadgeIcon,
  visit: FileTextIcon,
  empty: TrayIcon,
  done: CheckCircleIcon,
  todo: CircleIcon,
  warning: WarningCircleIcon,
  close: XIcon,
  back: ArrowLeftIcon,
  next: ArrowRightIcon,
  external: ArrowSquareOutIcon,
  add: PlusIcon,
  remove: TrashIcon,
};

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 36 }: IconProps) {
  const Picture = ICONS[name];

  let weight: "duotone" | "bold" = "duotone";
  if (size < 28) {
    weight = "bold";
  }

  return <Picture className="icon" size={size} weight={weight} aria-hidden="true" />;
}
