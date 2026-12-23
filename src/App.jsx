import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  Scissors,
  Activity,
  MessageSquare,
  Stethoscope,
  FileText,
  ClipboardList,
  FileCheck,
  FilePlus2,
  Image as ImageIcon,
  Plus,
  Search,
  Printer,
  Send,
  Upload,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Database,
  RefreshCw,
  Brain,
  Globe,
  Sparkles,
  Sun,
  Moon,
  CloudUpload,
  LogOut,
  Link2,
  X,
  ChevronDown,
  ChevronUp,
  Building2,
  Shield,
  Sparkles as SparkleIcon,
  Building,
  ShieldCheck,
  History,
  FileSpreadsheet,
  Download,
  Bot,
  Mail,
  Copy,
} from 'lucide-react';
import {
  ARTS_LIST,
  ESPECIALIDADES_LIST,
  INITIAL_MEDICOS,
  INITIAL_PLANTILLAS_PQ,
  INITIAL_INGRESOS,
  INITIAL_CIRUGIAS,
  INITIAL_ESPECIALISTAS,
} from './data/initialData';
import { NOMENCLADOR_OYT_6TA } from './data/nomencladorOYT';
import { DEFAULT_ART_CATALOG, getArtBrand, normalizeArtKey } from './data/artLogos';
import { VADEMECUM_ARGENTINO } from './data/vademecumArgentino';
import {
  formatFechaAR,
  limpiarTelefonoWhatsApp,
  parseCSVNomenclador,
  buscarProtocoloEnMemoria,
  compressImageToDataUrl,
  getDefaultPinFromMatricula,
} from './utils/helpers';
import {
  DocumentRP,
  DocumentECG,
  DocumentPQ,
  DocumentPMIReal,
  DocumentAltaReal,
} from './components/PrintDocuments';
import {
  ArtDistributionChart,
  SurgeriesByArtAndDoctorChart,
  SpecialistsVisualChart,
  OperationalDelayAlertsCard,
} from './components/DashboardCharts';
import { exportReportToExcel } from './utils/exportExcel';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import LoginScreen from './components/LoginScreen';
import RpModule from './components/RpModule';
import LaboratorioNBU from './components/LaboratorioNBU';
import SlackChatModule from './components/SlackChatModule';
import FloatingChatAlert from './components/FloatingChatAlert';
import SobreCirugiaModal from './components/SobreCirugiaModal';
import GattiPrivatePatientsModule from './components/GattiPrivatePatientsModule';
import PmiScannerModal from './components/PmiScannerModal';
import TrabajoDiarioModule from './components/TrabajoDiarioModule';
import ConfirmActionModal from './components/ConfirmActionModal';
import InternacionModule from './components/InternacionModule';
const POLICLINICA_DEFAULT_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPoAAABICAYAAADf7uhDAAAACXBIWXMAAAsTAAALEwEAmpwYAAABNmlDQ1BQaG90b3Nob3AgSUNDIHByb2ZpbGUAAHjarY6xSsNQFEDPi6LiUCsEcXB4kygotupgxqQtRRCs1SHJ1qShSmkSXl7VfoSjWwcXd7/AyVFwUPwC/0Bx6uAQIYODCJ7p3MPlcsGo2HWnYZRhEGvVbjrS9Xw5+8QMUwDQCbPUbrUOAOIkjvjB5ysC4HnTrjsN/sZ8mCoNTIDtbpSFICpA/0KnGsQYMIN+qkHcAaY6addAPAClXu4vQCnI/Q0oKdfzQXwAZs/1fDDmADPIfQUwdXSpAWpJOlJnvVMtq5ZlSbubBJE8HmU6GmRyPw4TlSaqo6MukP8HwGK+2G46cq1qWXvr/DOu58vc3o8QgFh6LFpBOFTn3yqMnd/n4sZ4GQ5vYXpStN0ruNmAheuirVahvAX34y/Axk/96FpPYgAAACBjSFJNAAB6JQAAgIMAAPn/AACA6AAAUggAARVYAAA6lwAAF2/XWh+QAAAU8klEQVR42uydfZhcVX3HP5sEMEBaFgEhZKtMNLxII3EitKCVwATQkqmzdFfxgbZKO6tgoT6F7iJV6wO2O7VWfIHHXV8KpRTIwA5ZbZVmfDQRLBW32BQUpBleQtNaXgYTAkkg2f7x+x3n7M29c+/cuXdmxPN9nvvM7tx7z5x77/me3+v53b41656gRzEfuAA4BvgrYBewGrgD+DjwGT3uMmAx8JfAz5LuxHR+AAeHX3TM66G+HAj8PnCS/v8rSuiPAyfodycCi4A36/+HAKPAnwG/rt+9Tkl/nHu8Dg69R/SzgBtUUvcBzwM/0X2GtDv1c5d+ZnRCeEI3gIuBK4H3u8fr4NB9oh8OXGFJ60eBbcBbVGK/BDyk+44NaONo4CDgSd0OAQZ13z36eRQwCZzjHreDI3rn8S7gr4G/BfYDNgEblLi/rccYiX68fs56Po+1jtsLvB1YCvwX8C+676PAH6lZ4ODgiN4BLLD+vgd4BjgbcbrNArfrvoKq7w/p9ycizrk9un+v7j9R/39YPw2ZbwdeVOK/H9gN/J3u218nAwcHR/QU8Bol2yRwAPAjYFz3XQUcBqwD/hd4E5AFtgB1PXcJ8LJF9IMQxxva1uHA6cALQEUnlcv1t/4B+JZOFuPAd4Hz3ON3cERPh+gFVaM/qt99GfihStgPIuGx21Van69E3wocCvya2u3o5yGIM24PcB+QB/qBHwDfB34HeCfwLPBJPe4DwIfVbu9zj9/BET15bFIyz6oE/0PgOaCk+y9FYua36jFDSs6HlZRLEE88qpYfhMTPa8DTSmyAO1U9L+n1fUaPWUMj9n6FZSYc7IaBgyN6+zgWCXkB3IQkv4A44d6uxP6mqu5XqoT/oRL7DJXWqEQ34bXtevx83X8csEongluBD6mWsAn4G7Xlv4Q4/b6o3wGcC9wF/LEbCg6O6PFxAPBZ4DrgWpWeV6nNvEht9terhN0FXKTq+G0qxfPA97Stoy2i79SJAGAj8EZt+049709VK/iY/n+Dmg7f0kkAJfda4FScc87BEb0tXIV41UFSVadV3f4QEko7Rkn/I+Bz2p+rgVsQp9ppiANuL3CkquvopwmtPacTAsCEmgeLgX9STeFWxLH3MOKVn6cTz+eAhToJfMINBQdH9Hg4A0lNtbEK+GdVw88FNgOnKEGvBh5BHGjHqnRejsTQH1Cpa8h9BJJYU9f/88D9OilcphL/g0j6bB5x6BUQx9wtakq8pP17n7ZzhP6Wc9I5OKJHxCK1xQ/w2fcmtYuziAPtacQxdxHwF2pHX6nSuE8nh8dUxV9hqfErkGy601XCTyFe9UXazm9oO7tVku8EqkhY7RngQuBTaue/B/g24rF/mxsWDo7o0fAHwMlN9h+lkv0NiHf9RSS+/bTa56tUet+vqv98JKf9eFXjj1EJ/LIeu1UnlQuQ0Np9iPMNnUT+R4l8KpKEc47+zinA11XKn6AaxnNuWDg4oofj1UisOgwHIiGuN6t0BUmm+YYS90KVvIcrIWeRlW19yEq1/RAn3DIl57BK7bWqTRyCOOX+D7gXeC2SFnsakjL7BSX/OXr+1SrNN7lh4eCIHo5BlbhRMB/4tNrbn0U86ZeoCj2gBN+LhNL69Pg+y44+SP/OKOEfQnLoT0Zi5s+prX8w4vUfBn5XNYVLVAu4GQnzfQxJ2DlCNQ0Hh1cMFqTQ3kUxzhtFQl+PKOmfRpJlFkU8/1X6ebxqCv+KONsmgR1quz+ApMau0mM3KLk36v/L1X5/t15HHokGODg4onvwViVMHJyJOM5QCR4HB6rdfjjiUX8ESbc9AUm3XQA8iKTE3qIaxIiS+zQkow49xsHBEb0JWRe2cf7+CV3T65HFMd9DFrasRJauXq9+gSzw90hpqiP1vG1Imaoq4vHf6oaHgyO6v/p8co9c16za7+fr/59S0r9WibxMv9+tqvuUTgD/7YaEgyN6cxxNunXa7gPWIwtUFqktfy4SdvOiT4/ZpsRejGTgmcy6uxHvfgX4sR7/GiT2nlEN4FCkMIaz0x0c0S0sUUIljd1IKu0NiJPOxilqb5/ZxBQ4Wwn+HSS8dj+SaHMk8A5V7d+oRF/sMR/ucUR3cESfixNSsPl3IctXJwP2/xsSMvs68JsB5sQzwNeU3L+KxNiXIY47G9uRunOPIk68TUDZDREHR/R9VfekUUa85c3wLDCGLGLxW1u+EAmVGWI/hWTAbVEz4EHgcRqVZLe7YeHgiB6MQxPu20uIF3xvhGPv1S0XINX/Q23xHyBr3Z9Wk2Cnag2vQpJnXock5cxHkokewaXEOjiiz8EBCfft+Rbs491KYj+iz6o9fpju31+l/AIldDNM06hc4+DgiI7knieJl2kUmohqzwe181MkQ26HEv9A3fbXezCPfZen7qf2uoODI7piPvEz4oIwS6O8cxj6EM950DUerDb5RlXdf6Yaw3NICG6HdR0LlOTznb3u4Ig+F6tp1FhPCnXE0RYFS5EUVj+8oKQ9GykQafAo4pR7TG3xmk4GjyNZdQ4OjugWliAvNZyfcN+eRNapR8GlyBp3P8wD/hP4qk4cy5HiF8vZd5XdLsQr/yQSb7+WxttiHBx+aYm+Avg8jcovSaIW0WT4CMFVXHeqip5HlqJ+U7frkFDacUiG3Ymq+i/RCWMJkiX3kCO6wyuF6GuQIg07Ca+XZt55dogS4Vxk/XZSeAnJYLsbuNFHMps4+UKkWsz5SIWaZtf3ALKA5WRkldq7kSSau5DCEzfReK/6YqSe3Rv0s2Iayk9v2Yykx0bBjG6T+hkFGaCILLjJ6FbTzbQVNvllkehDjXiVbVs9P6ebX5+rSB5ErQv9Nd+j920koXbNGFgZ4bn269jMWfcGn/tTj3HdOSQdHGBkOj8wGXZC35p1TzxIo0RTVCStpj8K/CNSc/2nSFx7GZLiegIS3z5Kbx5IKO+IEI3kRcTJdhiS+nqzEnxYJygT938WSba5XYk/xwE3nR8wRJ+NeW1jNF5SETSoxvEPDXpR1fZmmkwWm82zjdHXqOfntM/ZCG2Wtc+1DvbX/h595uUE2p21fELNJrBR3foj+KFKIePDD+ut8TIznR9YGYXo31f1tRvYhNR2+6rax2eqhnEmjTeoxsUOlcjzgPdag+5afYjvQSrD/pb1MB9GFrvcoVqFH9GHI8zmWZXOuZCBVkQq4NpELluzvpEEQ56JYAT/tOBOEN3uc137W9W/g/pc13tQ7RLR6yqFaykTvR8pZZazNLuypZWZsZG1NCFz3OqI0t30rW795urp/EA1THXf2wWCP4O8qeV6JLx1MVKp9SSSiwSY1y9fq5PH1Tr43gV8Banl/kW1z89T0h+HFKW8RL/7mp9aPp0fqFkqfZB/oawPfUhn93ITwlSVvLUAP8WkPuAJHSAT1vedhN1nI4nqEfu8PqLKmyTqupl+rE759wzJ6/o8y03GBjo2JpTwayP2r2iNmZqOraLPJLqP3dtp3K2OsRJSmPEBdeitJPlFMf1K6Heobf4J9UV8APHEX67Oto/ozT4PeaPrJsTz3i7GrFk845H4NllXR5A2NT3OkHuiBZ9BEsjQePvtiF5bPWKfq1afO4l+yz7PWf1PA6MWyVdGNBXKliTPaRthGLLGjRkLufz0lv5eIfqsStdVSMrqnUg5p+M78NsXI29sKSN14Nep7X6NTjy/h8Tbp1Tin46E19pFzSKDTcpxS2Vr1VE0YknFThJnXIlTjqFJDOt9yEb0RSSJqjXhjqb0+/0WSYdbMBHMGCh5pHUzkmf0nKplEvSHndspor+MvIbpw2ovb1SHWCexQm/OIiXzMLJybTni4b+Lxssbnk94ENifGWuwjbWpKeQ6JNUzliSJ0+e6JeE6TXRjZthaRX/C7Re1zWqYCh2AScvEyERQ28uec+kFom9HXqxwPVJA4kYaddo6jSMRD/ulerPeihSP3AqchVSiHU7RXrRVr5mYg8JIqRlPe2nC7nMtZhtl4oeTksCIx15P4/6U2xgbk3p+pslkm7OOte9rHcjkp7fkukX03SrJb0Pqtl1D93EQUkP+WpXc1+gNvBFxEu5J8LeyHhXNlmjVNtuudlBCZhPoc1Un0VKXnnvNmsSHIqjJrWhsSdyfMfwjE15pXrUny+n8gK0tFbtF9CuRZJVPI46vXsJliKfz1cha9fepGn9Hwnat9+HYiRPtDlw6qLon0eduo2pNNBNEywOIem/Svj9Fj6qOj/o+FOSUW5Bix25EQmh/QrRXNHUDBeSNMFcgGXlPRZFuASE17wxftAZSyWdgtKvC1jtI9GxCfe4FjNGIYU8gHvKkiJ6m6dQfZO5N5wdm8tNbZqxxV+oU0R9AYtGrkEqqvfwq4pVIgs53Ih6/tkUyjiSgpjski2EkxdWQfaTH+1uM4AOY1GvxJXoaqvseleAHIPXe9uvxm3gd8mqmViVpM5XahHSW+jycmiX527UNO6VOJ9XnXkHNIneR9hyaad9/O0rTLKzZ1CmXhkS/TQf6V+hsQkcc3I7EP1vJY18ZITMubGBkErg3mQ4Tvd0+m0U7dbrnkPMSY5JGtl/ciELdY+LEzfwb0vO9ITrbwbZPfYaA8bdPplzSEn2bEudUGvnlvYqbkLTbHR3+3aS85Ul57zvVZ5P5leuhMWAW2/QTP+RWsyaIdpx7ZiFMJkBtb2nSyE9vyaRJ9C8hqaN/TuMNp72ITyJe9he6JEnMoMi1QZpsBLstaaJn2xjMQx2cmFqRxsPWPR1v8/7EDdll8A/R2U64pRE33/yKJIm+DUlpPQnJYe9FPAVcqBPRni71oWY9zLgDyw7bdUJ1n7EGUJw+25Nar70UY4b2U2RL1nXGsfdHA56n7YSr+W3T+YE5GwEx9SSJ/l29aZfTe172PToJnYG8g60XVEYzMFpVGe34bye9xSMeFTwqbLV4kt6MxZcsgsRZLFRj7mKjVrSenEXKMY+Uj+KE88IcO8cplyTRb0He1nJWjz3EbyOr0t6LhP16RYrYXt/1EQZXRo8rWsSrdbjPJUuqR8kZz2qfsx7J2Ysw9zMTU2sxBUH69ZqjSHbz7M1kMxMgzSPnLwRlyi1ISPruQlajXQAc3gMP7Rlgg/oMNhC9yGQnYUuAHFJMoN3CE7btGUcqRdVEzBroIRqFJ2rMXZhh93mGxgq2Tva3VXt9xJqY4tr7a2msLzeFJ2yPvl/hiZLPJFiMIc1tP9AQ6pSbzg/UFtB4lXAczOoFfgPxXr+tS6TZrjfyJ8jKuA3IevNeh6kpZ0pJ5UJsxLBSUra6vLnFvkSt2Tam/TAqbjHECVWKIMnT7G8rMPc3ru+khiRgjdPIjMyGHD/m47cwTjjbnxMZ0/mBcn56S51G3brSAqTowhHIUtIw9OnEsFvJtRWJ7T2GvHZ4eYqk2IvUX/+xEvolnWQeQ2rObSXdeuxGwiadNGLKCCVRHLKdvvW3IC2rSrQcjTXSZpvR51Klsfyy0/1tJ5moZE24tZhjwNQJDCoOOWNpb0EqfVxpbguRUUP0vjXrnkhqwK5QaXpwCiTbiITENhD86qVUYGrGOTj8IiPJzLhlKZH8ZqRCzDb3uBwcuk/0Y1Lo378jq9+6TvKpSsWoQVlLBSvjXyDRYLOqeUsDjjE+jqVN2hhVm68vxFfSzOQoNVEDjX1cD7B7RyPYrN6S1km0aUzFKNefNLxVZMNKdnuvp0wjEce7L6itZvekr0k/Ry1VvwZMDhYKqa5eOywFm/zLyLvMu01yU0e7ahHbLAks4l9KeMiyy4pNBoopEdxuhdKgMkamamx/QB9MGSTjuCk3IXMzP0PSbXYTXodoNsZEEffcVnwU3rBsBhifqlTwkj1Joi9M+EJ2APf2AMmNY2Z4sFAoe/YZyTXOviWozMKCegjRZ2gkoZTaJLrf+SUa8fcgok9aE1cQKVvpWxptdhJ2vfU4qcrZNokeZQK0BcnYYKFQmqpUzJtkhrz3NsmEmaSXo+4i+ttUU3/oXpLrd6Z+V85nRs/RKMmbaTJYzCqqcdKb/av4x6mNR3iShre53VV1abTZLaJXLekZ9RpqHq0gQ+ve/5JnC5LoBpOez33GUZJE353wzZ7tkYdeV+ldbDL7Huoj0YwNbwo5FkNm8BlV4dNY8x002Io08tjLlvbRDtJos5MIqgEXVarPeCZ7P9MmUfNCBQ6DhUJpsFDoGywU+tK00Wd5BWKwUJicqlSGgAl1yP0802mwUJhpMthLnhl3ognh7KysCZKtRJvzU+UsFW/Y089igOrYLL/dLlecVJs1urMAJuvRhIz63soLNoc8WoD5Lg6Xqgn4b1KtGfdKIvtqlehDlqOJqUrF5BWXLAKb/d6SvOMBhLMHyBiNckCtJkuME+y1nfT53SHm1ls3x40G/H4zL7mR3Em2We0y0WvWZyt2ul3tt+ppK01f0nqPlO9zRI8p2c1AnapUMpZqZiaApZaaWvNRV+uEO9yMvT/B3KWhUe3wqo8aOmRNMDWPNK35SNV6ACmjhLfSaLPTyHnIaaRxtkWi+5X6jooxr+noJHr6M+UEUB4sFKoW6X/+juupSqWMFBo0XvZsiLQaCpFUIzQWRaxskehBXvfNSr4Rqw/GFs0GSLVWyyKl0WY3iZ7zMUdzhOeemxc72qp7HGdcHK0zMBY/z1E5kipXjDCDY0nzvoAtzClnBsow8ZdL+rXn9bqbSSmon3EcaGm02U37vNl+o83lQsZEpsnEYM6Pavt7f3PGEkb9AUIqM1Wp5KYqlZwjejjKwJDG04MGuJGoYbb1ZMSHa+z1diuU2mT3vvstrJ9FokcA0mizm9LcqM+rPY6wrKW9rKexltxPuyJEmpvzhwJMIHvL+Pxm3WcMFn20rPXAeqe6h8OQc/1UpWK8sHVLTTUDPGsd32zSMM62sKSIEvFLEzUjetHHYebXz9EWfjtum6MR7n2UY6sJmQSZAPW5SvgSYgLIHccRN95Ea/Tez34kG27c2ehtQGOUq61cdyOV6jQqxUyqnV4NcZ4YMkQhum2vt5twUmNuOm6YN3vG0lDKEYkep80w06TcZPDbGE6I6LkAB5j5P2rizEwISZOAeZecHba1l8bOQZLLVD+PvFAxKTwFvAV4vJtEd8tUHV4JSNJGT1o7SKrMlYPDLz2SJOd2VXGSeCHCfkie+x73iBwc2sf/DwD2a9CtqVfitwAAAABJRU5ErkJggg==";


// --- Mappers Supabase <-> UI ---
const dbToIngreso = (r) => ({
  id: r.id,
  nroSiniestro: r.nro_siniestro || '',
  hc: r.hc || '',
  telefono: r.telefono || '',
  telFijo: r.tel_fijo || '',
  dni: r.dni || '',
  apellidoNombre: r.apellido_nombre || '',
  sexo: r.sexo || 'M',
  art: r.art || 'PROVINCIA ART',
  fechaSiniestro: r.fecha_siniestro || '',
  fechaAtencion: r.fecha_atencion || '',
  profesional1ra: r.profesional_1ra_atencion || '',
  derivacion: r.derivacion || '',
  profesional: r.profesional || '',
  externaInterna: r.externa_interna || 'INTERNA',
  observacion: r.observacion || '',
  estado: r.estado || 'ACTIVO',
  empresa: r.empresa || '',
  dependencia: r.dependencia || '',
  cuit: r.cuit_empresa || '',
  fechaNac: r.fecha_nacimiento || '',
  domicilio: r.domicilio_calle || '',
  nro: r.domicilio_nro || '',
  piso: r.domicilio_piso || '-',
  dpto: r.domicilio_dpto || '-',
  localidad: r.localidad || 'SAN RAFAEL',
  provincia: r.provincia || 'MENDOZA',
  cp: r.cp || '5600',
});

const ingresoToDb = (i) => ({
  nro_siniestro: i.nroSiniestro.trim(),
  hc: i.hc || null,
  telefono: i.telefono || null,
  tel_fijo: i.telFijo || null,
  dni: i.dni.trim(),
  apellido_nombre: i.apellidoNombre.trim().toUpperCase(),
  sexo: i.sexo || 'M',
  art: i.art,
  fecha_siniestro: i.fechaSiniestro || null,
  fecha_atencion: i.fechaAtencion || null,
  profesional_1ra_atencion: i.profesional1ra || null,
  derivacion: i.derivacion || null,
  profesional: i.profesional || null,
  observacion: i.observacion || null,
  estado: i.estado || 'ACTIVO',
  empresa: i.empresa || null,
  dependencia: i.dependencia || null,
  cuit_empresa: i.cuit || null,
  fecha_nacimiento: i.fechaNac || null,
  domicilio_calle: i.domicilio || null,
  domicilio_nro: i.nro || null,
  domicilio_piso: i.piso || '-',
  domicilio_dpto: i.dpto || '-',
  localidad: i.localidad || 'SAN RAFAEL',
  provincia: i.provincia || 'MENDOZA',
  cp: i.cp || '5600',
});

const dbToCirugia = (r) => ({
  id: r.id,
  ingresoId: r.ingreso_id,
  nroSiniestro: r.nro_siniestro || '',
  tipoCirugia: r.tipo_cirugia || '',
  codigo: r.codigo_oyt || '',
  codigoSist: r.codigo_sistema || '',
  complejidad: r.complejidad || '',
  profesional: r.profesional || '',
  solicitada: r.fecha_solicitud || '',
  estado: r.estado_autorizacion || 'PENDIENTE',
  fechaCx: r.fecha_cx || '',
  hora: r.hora_cx || '07:00',
  drive: r.drive_estado || 'PENDIENTE',
  cxEstado: r.cx_estado || 'NO REALIZADA',
  arcoC: r.arco_c ? 'SI' : 'NO',
  ortopedia: r.ortopedia || '',
  detalle1: r.detalle_1 || '-',
  detalle2: r.detalle_2 || '-',
  documentacion: r.documentacion || 'PENDIENTE',
});

const cirugiaToDb = (c, ingresoId) => ({
  ingreso_id: ingresoId || null,
  nro_siniestro: c.nroSiniestro.trim(),
  tipo_cirugia: c.tipoCirugia,
  codigo_oyt: c.codigo || null,
  codigo_sistema: c.codigoSist || null,
  complejidad: c.complejidad || null,
  profesional: c.profesional || null,
  fecha_solicitud: c.solicitada || null,
  estado_autorizacion: c.estado || 'PENDIENTE',
  fecha_cx: c.fechaCx || null,
  hora_cx: c.hora || '07:00',
  drive_estado: c.drive || 'PENDIENTE',
  cx_estado: c.cxEstado || 'NO REALIZADA',
  arco_c: c.arcoC === 'SI',
  ortopedia: c.ortopedia ? String(c.ortopedia).trim().toUpperCase() : null,
  detalle_1: c.detalle1 || '-',
  detalle_2: c.detalle2 || '-',
  documentacion: c.documentacion || 'PENDIENTE',
});

const getCanalVerificacionArt = (artName) => {
  const norm = String(artName || '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (norm.includes('PROVINCIA')) {
    return {
      tipo: 'CONEXIA',
      portal: 'Conexia — Provincia ART',
      url: 'https://provart.conexia.com.ar:8443/ProvinciaWeb/app/Main.py',
      badgeCls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    };
  }
  if (norm.includes('PREVENCION')) {
    return {
      tipo: 'CONEXIA',
      portal: 'Conexia — Prevención ART',
      url: 'https://prevencionart.conexia.com.ar/PrevencionART/app/Main.py',
      badgeCls: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30',
    };
  }
  if (norm.includes('SEGUNDA') && norm.includes('ART')) {
    return {
      tipo: 'CONEXIA',
      portal: 'Conexia — La Segunda ART',
      url: 'https://lasegunda.conexia.com.ar/La_Segunda_Web/init.do',
      badgeCls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    };
  }
  return {
    tipo: 'THUNDERBIRD',
    portal: 'Correo Thunderbird',
    url: '',
    badgeCls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  };
};

const dbToEspecialista = (r) => ({
  id: r.id,
  ingresoId: r.ingreso_id,
  nroSiniestro: r.nro_siniestro || '',
  especialidad: r.especialidad || 'CARDIOLOGIA',
  fechaAtencion: r.fecha_atencion || '',
  profesional: r.profesional || '',
  estado: r.estado || 'PENDIENTE',
  observaciones: r.observaciones || '',
});

const dbToMedico = (r) => ({
  id: r.id,
  nombre: r.nombre_completo,
  especialidad: r.especialidad || '',
  matricula: r.matricula || '',
  firmaUrl: r.firma_url || '',
  pinAcceso: r.pin_acceso || '',
});

const dbToPlantillaPq = (r) => ({
  id: r.id,
  codigoOyt: r.codigo_oyt || '',
  titulo: r.titulo || '',
  diagPre: r.diag_pre || '',
  diagPost: r.diag_post || '',
  hallazgos: r.hallazgos || '',
  procedimiento: r.procedimiento || '',
  usos: r.usos || 1,
});

function MinimalNavIcon({ id, active }) {
  const stroke = active ? 'currentColor' : 'currentColor';
  switch (id) {
    case 'dashboard':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <rect x="2.5" y="2.5" width="6" height="6" rx="1.8" stroke={stroke} strokeWidth="1.6" />
          <rect x="11.5" y="2.5" width="6" height="4" rx="1.5" stroke={stroke} strokeWidth="1.6" />
          <rect x="11.5" y="9" width="6" height="8.5" rx="1.8" stroke={stroke} strokeWidth="1.6" />
          <rect x="2.5" y="11" width="6" height="6.5" rx="1.8" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'ingresos':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <circle cx="10" cy="6.5" r="3.2" stroke={stroke} strokeWidth="1.6" />
          <path d="M4 16.5C4.8 13.5 7.1 12 10 12C12.9 12 15.2 13.5 16 16.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'cirugias':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <path d="M3.5 16.5L16.5 3.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11.5 3.5H16.5V8.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="6.5" cy="6.5" r="2.2" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'ecg':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <path d="M2 10.5H5.5L7.5 5.5L10.5 15L12.8 8.5L14.5 10.5H18" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'especialistas':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <circle cx="10" cy="10" r="7" stroke={stroke} strokeWidth="1.6" />
          <path d="M10 6.8V13.2M6.8 10H13.2" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'rp':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <rect x="4" y="2.5" width="12" height="15" rx="2.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M7.2 7H12.8M7.2 10.2H12.8M7.2 13.4H10.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'pq':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <polygon points="10,2.5 17,6.5 17,13.5 10,17.5 3,13.5 3,6.5" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="10" cy="10" r="2" fill={stroke} />
        </svg>
      );
    case 'alta':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <circle cx="10" cy="10" r="7" stroke={stroke} strokeWidth="1.6" />
          <path d="M6.8 10.2L9 12.4L13.5 7.8" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pmi':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <rect x="3.5" y="3.5" width="13" height="13" rx="3" stroke={stroke} strokeWidth="1.6" />
          <path d="M10 7V13M7 10H13" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'firmas':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <path d="M3 14.5C5.5 11.5 7 15.5 9.5 12.5C11.5 10 13.5 14.5 17 11.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12.5 4.5L15.5 7.5L8.5 14.5H5.5V11.5L12.5 4.5Z" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0">
          <rect x="3" y="4" width="14" height="12" rx="2.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M7 8H13M7 12H11" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'trabajo_diario', label: 'Trabajo Diario' },
  { id: 'ingresos', label: 'Ingresos' },
  { id: 'internacion', label: 'Internación' },
  { id: 'cirugias', label: 'Cirugías & OYT' },
  { id: 'practicas_menores', label: 'Prácticas menores' },
  { id: 'ecg', label: 'Informe ECG' },
  { id: 'especialistas', label: 'Especialistas' },
  { id: 'rp', label: 'RP + Vademécum' },
  { id: 'pq', label: 'Protocolo QX' },
  { id: 'alta', label: 'Alta médica SRT' },
  { id: 'pmi', label: 'PMI (ingreso)' },
  { id: 'firmas', label: 'Logo y firmas' },
  { id: 'laboratorio_nbu', label: 'Laboratorio NBU' },
  { id: 'chat_interno', label: 'Chat Interno' },
];

// Contador animado para los KPIs (respeta "reducir movimiento")
function CountUp({ value, duration = 900 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{display}</>;
}

const EMPTY_INGRESO = {
  nroSiniestro: '', hc: '', telefono: '', telFijo: '', dni: '', apellidoNombre: '',
  sexo: 'M', art: 'ANDINA ART', fechaSiniestro: '',
  fechaAtencion: new Date().toISOString().slice(0, 10),
  profesional1ra: '', derivacion: '', profesional: '', externaInterna: 'INTERNA',
  observacion: '', estado: 'ACTIVO', empresa: '', dependencia: '', cuit: '', fechaNac: '',
  domicilio: '', nro: '', piso: '-', dpto: '-', localidad: 'SAN RAFAEL', provincia: 'MENDOZA', cp: '5600',
};

const mapPerfilToSession = (perfil) => {
  const mappedRole =
    perfil.rol === 'superadmin' || perfil.rol === 'admin'
      ? 'admin'
      : perfil.rol === 'gerencia' || perfil.rol === 'quirofano' || perfil.rol === 'stats'
      ? 'stats'
      : perfil.rol === 'internacion' || perfil.rol === 'medico_secre'
      ? 'medico_secre'
      : 'medico';

  return {
    id: perfil.id,
    email: perfil.email,
    role: mappedRole,
    rawRol: perfil.rol,
    medicoId: perfil.medico_id || null,
    nombre: perfil.nombre,
    rolLabel:
      perfil.rol === 'superadmin'
        ? 'Superusuario'
        : perfil.rol === 'admin'
        ? 'Coordinación ART'
        : perfil.rol === 'gerencia'
        ? 'Gerencia'
        : perfil.rol === 'quirofano'
        ? 'Quirófano (Solo lectura)'
        : perfil.rol === 'stats'
        ? 'Solo Estadísticas'
        : perfil.rol === 'internacion'
        ? 'Internación'
        : perfil.rol === 'medico_secre'
        ? 'Secretaría Consultorio'
        : 'Portal Médico',
  };
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(Boolean(isSupabaseConfigured));
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFilter, setExportFilter] = useState({
    art: 'TODAS',
    dateFrom: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10),
    dateTo: new Date().toISOString().slice(0, 10),
    onlyActivos: false,
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [loadingDb, setLoadingDb] = useState(false);

  // Datos principales
  const [ingresos, setIngresos] = useState(isSupabaseConfigured ? [] : INITIAL_INGRESOS);
  const [cirugias, setCirugias] = useState(isSupabaseConfigured ? [] : INITIAL_CIRUGIAS);
  const [practicasMenores, setPracticasMenores] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_practicas_menores_v437');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [pmForm, setPmForm] = useState({
    nroSiniestro: '',
    tipoPractica: 'YESO',
    descripcion: '',
    profesional: 'DR. GATTI ANDRÉS',
    fecha: new Date().toISOString().slice(0, 10),
    estado: 'REALIZADA',
    observaciones: '',
  });
  const [showPmModal, setShowPmModal] = useState(false);
  const [especialistas, setEspecialistas] = useState(isSupabaseConfigured ? [] : INITIAL_ESPECIALISTAS);
  const [medicos, setMedicos] = useState(INITIAL_MEDICOS);
  const [nomenclador, setNomenclador] = useState(NOMENCLADOR_OYT_6TA);
  const [vademecum, setVademecum] = useState(VADEMECUM_ARGENTINO);
  const [plantillasPq, setPlantillasPq] = useState(INITIAL_PLANTILLAS_PQ);
  const [logoUrl, setLogoUrl] = useState('');
  const [gattiPrestadores, setGattiPrestadores] = useState([]);
  const [selectedPrestadorId, setSelectedPrestadorId] = useState('default');
  const [gattiPrivatePatients, setGattiPrivatePatients] = useState([]);
  const [gattiObrasSociales, setGattiObrasSociales] = useState([]);
  const [newPrestador, setNewPrestador] = useState({ nombre: '', direccion: '', telefono: '', logoUrl: '' });
  const [customArts, setCustomArts] = useState([]);
  const [showAddArtModal, setShowAddArtModal] = useState(false);
  const [newArtForm, setNewArtForm] = useState({ nombre: '', color: '#3D5AFE', logoUrl: '' });

  const [savedEmpresas, setSavedEmpresas] = useState([]);
  const [savedOrtopedias, setSavedOrtopedias] = useState([]);
  const [dniMemoryMatches, setDniMemoryMatches] = useState([]);
  const [updatePrevDniAddress, setUpdatePrevDniAddress] = useState(true);
  const [showEmpresaSuggestions, setShowEmpresaSuggestions] = useState(false);
  const [savedMedicosMem, setSavedMedicosMem] = useState([]);
  const [savedDerivacionesMem, setSavedDerivacionesMem] = useState([]);
  const [savedCallesMem, setSavedCallesMem] = useState([]);

  const [hiddenMemorias, setHiddenMemorias] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_hidden_memorias_v431');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            medico: Array.isArray(parsed.medico) ? parsed.medico : [],
            derivacion: Array.isArray(parsed.derivacion) ? parsed.derivacion : [],
            empresa: Array.isArray(parsed.empresa) ? parsed.empresa : [],
            calle: Array.isArray(parsed.calle) ? parsed.calle : [],
          };
        }
      }
    } catch {}
    return { medico: [], derivacion: [], empresa: [], calle: [] };
  });

  const persistHiddenMemorias = async (nextHidden) => {
    setHiddenMemorias(nextHidden);
    try {
      localStorage.setItem('artpro_hidden_memorias_v431', JSON.stringify(nextHidden));
    } catch {}
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('configuracion')
          .upsert({ clave: 'hidden_memorias', valor: JSON.stringify(nextHidden) }, { onConflict: 'clave' });
      } catch {}
    }
  };

  const [activeMemoryField, setActiveMemoryField] = useState(null);
  const [memoryAddModal, setMemoryAddModal] = useState(null); // { type: 'medico'|'derivacion'|'empresa'|'calle', targetField?: string, value: string, cuit?: string }
  const [catalogManageModal, setCatalogManageModal] = useState(null); // { type: 'art'|'medico'|'derivacion'|'empresa'|'calle', targetField?: string, editingKey: string|null, editValue: string, editCuit: string }

  // Estados Ingresos
  const [searchIng, setSearchIng] = useState('');
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const [expandedIngMonths, setExpandedIngMonths] = useState(() => ({ [currentMonthKey]: true }));
  const [showRealizadasGroup, setShowRealizadasGroup] = useState(false);
  const [showIngModal, setShowIngModal] = useState(false);
  const [showPmiScannerModal, setShowPmiScannerModal] = useState(false);
  const [editingIng, setEditingIng] = useState(null);
  const [ingForm, setIngForm] = useState(EMPTY_INGRESO);

  // Estados Trabajo Diario (Agenda del día con memoria de 30 días)
  const [internaciones, setInternaciones] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_internaciones_v434');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [evolucionesInternacion, setEvolucionesInternacion] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_evoluciones_internacion_v434');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [internacionSelectedSin, setInternacionSelectedSin] = useState('');
  const [trabajoDiarioDate, setTrabajoDiarioDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [trabajoDiarioEntries, setTrabajoDiarioEntries] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_trabajo_diario_v428');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  // Destello suave al crear o guardar fila + Modal propio de confirmación
  const [highlightedRowId, setHighlightedRowId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirmar',
    variant: 'danger',
    onConfirm: null,
  });

  // Estados Cirugías & OYT
  const [searchCx, setSearchCx] = useState('');
  const [cxFilterEstado, setCxFilterEstado] = useState('TODAS');
  const [expandedCxId, setExpandedCxId] = useState(null);
  const [showCxModal, setShowCxModal] = useState(false);
  const [editingCxId, setEditingCxId] = useState(null);
  const [sobreCirugia, setSobreCirugia] = useState(null);
  const [oytRegionFilter, setOytRegionFilter] = useState('TODAS');
  const [oytQuery, setOytQuery] = useState('');
  const [cxPracticas, setCxPracticas] = useState([]);
  const [cxForm, setCxForm] = useState({
    nroSiniestro: '', tipoCirugia: '', codigo: '', codigoSist: '', complejidad: '',
    profesional: 'DR. JAVIER A. HERNÁNDEZ', solicitada: new Date().toISOString().slice(0, 10),
    estado: 'PENDIENTE', fechaCx: '', hora: '07:00', drive: 'PENDIENTE',
    cxEstado: 'NO REALIZADA', arcoC: 'NO', ortopedia: '', detalle1: '-', detalle2: '-', documentacion: 'PENDIENTE',
  });

  // Especialistas
  const [espFilter, setEspFilter] = useState('TODAS');
  const [espMonthFilter, setEspMonthFilter] = useState(() => new Date().toISOString().slice(0, 7));
  const [showEspModal, setShowEspModal] = useState(false);
  const [editingEsp, setEditingEsp] = useState(null);
  const [espForm, setEspForm] = useState({
    nroSiniestro: '', especialidad: 'CARDIOLOGIA',
    fechaAtencion: new Date().toISOString().slice(0, 10),
    profesional: 'DR. MORA', estado: 'PENDIENTE', observaciones: '',
  });

  // ECG
  const [ecgSiniestro, setEcgSiniestro] = useState('');
  const [ecgMedicoId, setEcgMedicoId] = useState('');
  const [ecgForm, setEcgForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    medicoTratante: '', practicaIndicada: '', tecnicosSatisfactorios: true,
    frecuencia: '72', ritmoSinusal: true, ritmoOtro: '', pr: '0.16', ondaP: 'Normal',
    qrs: '0.08', qt: '0.38', ejeQrs: '+60°',
    observaciones: 'Trazado dentro de parámetros normales.',
    conclusion: 'APTO QUIRÚRGICO DESDE EL PUNTO DE VISTA CARDIOLÓGICO.',
  });

  // RP + Vademécum Argentino
  const [rpSiniestro, setRpSiniestro] = useState('');
  const [rpMedicoId, setRpMedicoId] = useState('');
  const [vadQuery, setVadQuery] = useState('');
  const [vadCat, setVadCat] = useState('TODAS');
  const [rpForm, setRpForm] = useState({
    fecha: new Date().toISOString().slice(0, 10), solicito: '', diagnostico: '',
  });
  const [newMedVad, setNewMedVad] = useState({ nombre: '', marcas: '', presentacion: '', posologia: '', categoria: 'Analgésico / AINE' });

  // Protocolo Quirúrgico Inteligente (con Memoria)
  const [pqSiniestro, setPqSiniestro] = useState('');
  const [pqMedicoId, setPqMedicoId] = useState('');
  const [pqSurgeryBanner, setPqSurgeryBanner] = useState(null); // Info de la cirugía detectada + estado memoria
  const [pqTituloMemoria, setPqTituloMemoria] = useState('');
  const [pqCodigoOyt, setPqCodigoOyt] = useState('');
  const [pqForm, setPqForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    servicio: 'TRAUMATOLOGÍA', ayudante1: 'DR. LEITON', ayudante2: '',
    anestesista: 'DR. GARCIA', tipoAnestesia: 'RAQUÍDEA', modalidad: 'PROGRAMADA',
    horaInicio: '08:00', horaFin: '09:30', anatomiaPatologica: 'NO', estudiosIntra: 'ARCO EN C',
    diagPre: INITIAL_PLANTILLAS_PQ[0].diagPre,
    diagPost: INITIAL_PLANTILLAS_PQ[0].diagPost,
    hallazgos: INITIAL_PLANTILLAS_PQ[0].hallazgos,
    procedimiento: INITIAL_PLANTILLAS_PQ[0].procedimiento,
  });

  // Alta Médica SRT Real (exacta a ALTA MEDICA REAL.pdf)
  const [altaSiniestro, setAltaSiniestro] = useState('');
  const [altaMedicoId, setAltaMedicoId] = useState('');
  const [altaForm, setAltaForm] = useState({
    tipoContingencia: 'Accidente de trabajo',
    fechaInasistencia: '',
    motivoConsulta: '',
    diagnostico: 'DESGARRO RODILLA IZQUIERDA',
    indicaciones: 'CX - FKT',
    esAltaMedica: true,
    esFinTratamiento: false,
    tratamientoPendiente: 'NO',
    pendOdonto: false,
    pendDerma: false,
    pendPsico: false,
    proximaRevision: '',
    fechaRetorno: new Date().toISOString().slice(0, 10),
    horaRetorno: '',
    fechaAlta: new Date().toISOString().slice(0, 10),
    horaAlta: '08:40',
    motivoCese: 'Alta Médica',
    recalificacion: 'NO',
    secuelas: 'NO',
    mantenimiento: 'NO',
    psicologico: 'NO',
    estimacionSecuelas: 'NO',
  });

  // PMI Real (exacta a PMI REAL.pdf)
  const [pmiSiniestro, setPmiSiniestro] = useState('');
  const [pmiMedicoId, setPmiMedicoId] = useState('');
  const [pmiForm, setPmiForm] = useState({
    tipoContingencia: 'Accidente de trabajo',
    telAlternativo: '',
    emailTrabajador: '',
    domicilioEmpleador: '',
    telEmpleador: '',
    contactoEmpleador: '',
    celEmpleador: '',
    emailEmpleador: '',
    establecimientoAccidente: '',
    domicilioAccidente: '',
    fechaAccidente: '',
    horaAccidente: '',
    fechaInasistencia: new Date().toISOString().slice(0, 10),
    horaInasistencia: '',
    fechaAtencion: new Date().toISOString().slice(0, 10),
    horaAtencion: '',
    motivoConsulta: 'PACIENTE CONSULTA POR TRAUMATISMO LABORAL. SE INDICA INTERCONSULTA CON TRAUMATOLOGIA.',
    diagnostico: '',
    indicaciones: '',
    bajaLaboral: 'SI',
    proximaRevision: '',
    horaProximaRevision: '',
    fechaProbableAlta: '',
    fechaRetorno: '',
    fechaAsistencia: new Date().toISOString().slice(0, 10),
  });

  const [newDoc, setNewDoc] = useState({ nombre: '', especialidad: 'Traumatología y Ortopedia', matricula: '' });


  const triggerRowFlash = (rowId) => {
    if (!rowId) return;
    setHighlightedRowId(rowId);
    setTimeout(() => {
      setHighlightedRowId((curr) => (curr === rowId ? null : curr));
    }, 1900);
  };

  const closeConfirmDialog = () => {
    setConfirmDialog((prev) => ({ ...prev, open: false, onConfirm: null }));
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- SINCRONIZACIÓN DE SESIÓN SEGURA CON SUPABASE AUTH ---
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    let mounted = true;

    const guardTimer = setTimeout(() => {
      if (mounted) setAuthChecking(false);
    }, 6000);

    const applyAuthUser = async (authUser) => {
      if (!authUser) {
        if (mounted) {
          setSession(null);
          setAuthChecking(false);
        }
        return;
      }

      try {
        const { data: perfil, error } = await supabase
          .from('perfiles')
          .select('id, email, nombre, rol, medico_id, activo')
          .eq('id', authUser.id)
          .single();

        if (!mounted) return;

        if (error || !perfil || !perfil.activo) {
          try { await supabase.auth.signOut(); } catch {}
          setSession(null);
          setAuthChecking(false);
          return;
        }

        const mapped = mapPerfilToSession(perfil);
        setSession(mapped);
        if (mapped.role === 'medico' && mapped.medicoId) {
          setRpMedicoId(mapped.medicoId);
          setPqMedicoId(mapped.medicoId);
          setActiveTab((prev) => (['cirugias', 'rp', 'pq', 'prestadores'].includes(prev) ? prev : 'rp'));
        } else if (mapped.rawRol === 'quirofano' || String(mapped.email || '').toLowerCase() === 'quirofano@artpro.local') {
          setActiveTab('cirugias');
        } else if (mapped.role === 'stats') {
          setActiveTab('dashboard');
        }
      } catch {
        if (mounted) setSession(null);
      } finally {
        if (mounted) setAuthChecking(false);
      }
    };

    supabase.auth.getSession()
      .then(({ data }) => applyAuthUser(data?.session?.user))
      .catch(() => {
        if (mounted) {
          setSession(null);
          setAuthChecking(false);
        }
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, authSession) => {
      applyAuthUser(authSession?.user);
    });

    return () => {
      mounted = false;
      clearTimeout(guardTimer);
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // --- CARGA DESDE SUPABASE + TIEMPO REAL ---
  const fetchAllFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !session) return;
    setLoadingDb(true);
    try {
      const [resIng, resCx, resEsp, resMed, resCfg, resPrivPac, resPq, resVad] = await Promise.all([
        supabase.from('ingresos').select('*').is('deleted_at', null).order('created_at', { ascending: false }),
        supabase.from('cirugias').select('*').is('deleted_at', null).order('created_at', { ascending: false }),
        supabase.from('controles_especialistas').select('*').order('created_at', { ascending: false }),
        supabase.from('medicos').select('*').order('nombre_completo', { ascending: true }),
        supabase.from('configuracion').select('*').in('clave', ['logo_url', 'gatti_prestadores', 'gatti_obras_sociales', 'custom_arts', 'empresas_memoria', 'ortopedias_memoria', 'medicos_memoria', 'derivaciones_memoria', 'calles_memoria']),
        supabase.from('pacientes_gatti').select('*').order('created_at', { ascending: false }),
        supabase.from('plantillas_protocolos').select('*').order('usos', { ascending: false }),
        supabase.from('vademecum').select('*').order('nombre', { ascending: true }),
      ]);

      if (resIng.data) {
        const mappedIng = resIng.data.map(dbToIngreso);
        setIngresos(mappedIng);
        const cuitMap = new Map();
        mappedIng.forEach((row) => {
          const ck = normalizeCuitKey(row.cuit);
          const ek = normalizeCanonKey(row.empresa);
          if (ck.length >= 8 && ek) {
            if (!cuitMap.has(ck)) cuitMap.set(ck, new Set());
            cuitMap.get(ck).add(ek);
          }
        });
        const sharedCuits = Array.from(cuitMap.entries()).filter(([, set]) => set.size > 1);
        if (sharedCuits.length > 0) {
          showToast(`Atención: se detectaron ${sharedCuits.length} CUIT(s) con más de una razón social. Revisá con schema_v10_limpieza_duplicados.sql`, 'error');
        }
        if (mappedIng.length > 0) {
          setEcgSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setRpSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setPqSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setAltaSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setPmiSiniestro((p) => p || mappedIng[0].nroSiniestro);
        }
      }
      if (resCx.data) setCirugias(resCx.data.map(dbToCirugia));
      if (resEsp.data) setEspecialistas(resEsp.data.map(dbToEspecialista));

      if (resMed.data && resMed.data.length > 0) {
        const mappedMed = resMed.data.map(dbToMedico);
        setMedicos(mappedMed);
        setRpMedicoId((p) => p || mappedMed[0].id);
        setPqMedicoId((p) => p || mappedMed[0].id);
        setAltaMedicoId((p) => p || mappedMed[0].id);
        setPmiMedicoId((p) => p || mappedMed[0].id);
        const mora = mappedMed.find((m) => m.nombre.includes('MORA'));
        setEcgMedicoId((p) => p || (mora ? mora.id : mappedMed[0].id));
      }

      if (Array.isArray(resCfg.data)) {
        const logoRow = resCfg.data.find((x) => x.clave === 'logo_url');
        if (logoRow?.valor) setLogoUrl(logoRow.valor);
        const gattiRow = resCfg.data.find((x) => x.clave === 'gatti_prestadores');
        if (gattiRow?.valor) {
          try {
            const parsed = JSON.parse(gattiRow.valor);
            if (Array.isArray(parsed)) setGattiPrestadores(parsed);
          } catch {}
        }
        const osRow = resCfg.data.find((x) => x.clave === 'gatti_obras_sociales');
        if (osRow?.valor) {
          try {
            const parsedOs = JSON.parse(osRow.valor);
            if (Array.isArray(parsedOs)) setGattiObrasSociales(parsedOs);
          } catch {}
        }
        const artsRow = resCfg.data.find((x) => x.clave === 'custom_arts');
        if (artsRow?.valor) {
          try {
            const parsed = JSON.parse(artsRow.valor);
            if (Array.isArray(parsed)) setCustomArts(parsed);
          } catch {}
        }
        const empRow = resCfg.data.find((x) => x.clave === 'empresas_memoria');
        if (empRow?.valor) {
          try {
            const parsed = JSON.parse(empRow.valor);
            if (Array.isArray(parsed)) setSavedEmpresas(parsed);
          } catch {}
        }
        const ortRow = resCfg.data.find((x) => x.clave === 'ortopedias_memoria');
        if (ortRow?.valor) {
          try {
            const parsed = JSON.parse(ortRow.valor);
            if (Array.isArray(parsed)) setSavedOrtopedias(parsed);
          } catch {}
        }
        const medMemRow = resCfg.data.find((x) => x.clave === 'medicos_memoria');
        if (medMemRow?.valor) {
          try {
            const parsed = JSON.parse(medMemRow.valor);
            if (Array.isArray(parsed)) setSavedMedicosMem(parsed);
          } catch {}
        }
        const derivMemRow = resCfg.data.find((x) => x.clave === 'derivaciones_memoria');
        if (derivMemRow?.valor) {
          try {
            const parsed = JSON.parse(derivMemRow.valor);
            if (Array.isArray(parsed)) setSavedDerivacionesMem(parsed);
          } catch {}
        }
        const calleMemRow = resCfg.data.find((x) => x.clave === 'calles_memoria');
        if (calleMemRow?.valor) {
          try {
            const parsed = JSON.parse(calleMemRow.valor);
            if (Array.isArray(parsed)) setSavedCallesMem(parsed);
          } catch {}
        }
      }

      if (resPrivPac?.data) {
        setGattiPrivatePatients(
          resPrivPac.data.map((r) => ({
            id: r.id,
            medicoId: r.medico_id,
            prestadorId: r.prestador_id || 'consultorio_privado',
            prestadorNombre: r.prestador_nombre || 'CONSULTORIO PRIVADO DR. GATTI',
            apellidoNombre: r.apellido_nombre || '',
            dni: r.dni || '',
            fechaNac: r.fecha_nacimiento || '',
            telefono: r.telefono || '',
            obraSocial: r.obra_social || 'PARTICULAR',
            nroAfiliado: r.nro_afiliado || '',
            domicilio: r.domicilio || '',
            localidad: r.localidad || 'SAN RAFAEL',
            observaciones: r.observaciones || '',
            nroSiniestro: `OS-${r.dni || ''}`,
            hc: r.nro_afiliado || 'PARTICULAR',
            art: `${r.obra_social || 'PARTICULAR'} (${r.nro_afiliado || 'S/A'})`,
          }))
        );
      }

      if (resPq.data && resPq.data.length > 0) {
        const dbPl = resPq.data.map(dbToPlantillaPq);
        // Merge with initial templates avoiding duplicates
        const titles = new Set(dbPl.map((x) => x.titulo.toLowerCase()));
        const extras = INITIAL_PLANTILLAS_PQ.filter((x) => !titles.has(x.titulo.toLowerCase()));
        setPlantillasPq([...dbPl, ...extras]);
      }

      if (resVad.data && resVad.data.length > 0) {
        const dbNames = new Set(resVad.data.map((x) => x.nombre.toLowerCase()));
        const extras = VADEMECUM_ARGENTINO.filter((x) => !dbNames.has(x.nombre.toLowerCase()));
        setVademecum([...resVad.data, ...extras]);
      }
    } catch (err) {
      console.error(err);
      showToast('Error al sincronizar con Supabase', 'error');
    } finally {
      setLoadingDb(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setEcgSiniestro(INITIAL_INGRESOS[0].nroSiniestro);
      setRpSiniestro(INITIAL_INGRESOS[0].nroSiniestro);
      setPqSiniestro(INITIAL_INGRESOS[1].nroSiniestro);
      setAltaSiniestro(INITIAL_INGRESOS[1].nroSiniestro);
      setPmiSiniestro(INITIAL_INGRESOS[2].nroSiniestro);
      setEcgMedicoId('m10');
      setRpMedicoId('m1');
      setPqMedicoId('m1');
      setAltaMedicoId('m1');
      setPmiMedicoId('m12');
      return;
    }

    if (!session) return;

    fetchAllFromSupabase();

    const channel = supabase
      .channel('art-pro-v4-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ingresos' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cirugias' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'controles_especialistas' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medicos' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'configuracion' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'plantillas_protocolos' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vademecum' }, fetchAllFromSupabase)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, fetchAllFromSupabase]);

  const isPrivatePrestadorActive = Boolean(
    selectedPrestadorId && selectedPrestadorId !== 'default'
  );

  const activePrestadorObj = useMemo(() => {
    if (!isPrivatePrestadorActive) return null;
    return (gattiPrestadores || []).find((p) => p.id === selectedPrestadorId) || {
      id: selectedPrestadorId,
      nombre: 'CONSULTORIO PRIVADO DR. GATTI',
    };
  }, [isPrivatePrestadorActive, gattiPrestadores, selectedPrestadorId]);

  const findIngreso = useCallback(
    (siniestro) => {
      const target = String(siniestro || '').trim().toLowerCase();
      if (!target) return undefined;
      if (isPrivatePrestadorActive) {
        return (
          gattiPrivatePatients.find(
            (p) =>
              String(p.nroSiniestro || '').trim().toLowerCase() === target ||
              String(p.dni || '').trim().toLowerCase() === target
          ) ||
          ingresos.find(
            (i) => i.nroSiniestro.trim().toLowerCase() === target
          )
        );
      }
      return (
        ingresos.find(
          (i) => i.nroSiniestro.trim().toLowerCase() === target
        ) ||
        gattiPrivatePatients.find(
          (p) =>
            String(p.nroSiniestro || '').trim().toLowerCase() === target ||
            String(p.dni || '').trim().toLowerCase() === target
        )
      );
    },
    [ingresos, gattiPrivatePatients, isPrivatePrestadorActive]
  );

  const saveGattiPrivatePaciente = async (pacData) => {
    const docId = session?.medicoId || medicos.find((m) => String(m.matricula || '').includes('10165'))?.id || 'm3';
    const record = {
      id: pacData.id || 'pg_' + Date.now(),
      medicoId: docId,
      prestadorId: pacData.prestadorId || selectedPrestadorId || 'consultorio_privado',
      prestadorNombre: pacData.prestadorNombre || activePrestadorObj?.nombre || 'CONSULTORIO PRIVADO DR. GATTI',
      apellidoNombre: String(pacData.apellidoNombre || '').trim().toUpperCase(),
      dni: String(pacData.dni || '').trim(),
      fechaNac: pacData.fechaNac || '',
      telefono: String(pacData.telefono || '').trim(),
      obraSocial: String(pacData.obraSocial || 'PARTICULAR').trim().toUpperCase(),
      nroAfiliado: String(pacData.nroAfiliado || '').trim().toUpperCase(),
      domicilio: String(pacData.domicilio || '').trim().toUpperCase(),
      localidad: String(pacData.localidad || 'SAN RAFAEL').trim().toUpperCase(),
      observaciones: String(pacData.observaciones || '').trim(),
      nroSiniestro: `OS-${String(pacData.dni || '').trim()}`,
      hc: String(pacData.nroAfiliado || '').trim() || 'PARTICULAR',
      art: `${String(pacData.obraSocial || 'PARTICULAR').trim().toUpperCase()} (${pacData.nroAfiliado || 'S/A'})`,
    };

    if (isSupabaseConfigured && supabase) {
      const payload = {
        medico_id: record.medicoId,
        prestador_id: record.prestadorId,
        prestador_nombre: record.prestadorNombre,
        apellido_nombre: record.apellidoNombre,
        dni: record.dni,
        fecha_nacimiento: record.fechaNac || null,
        telefono: record.telefono || null,
        obra_social: record.obraSocial,
        nro_afiliado: record.nroAfiliado || null,
        domicilio: record.domicilio || null,
        localidad: record.localidad || 'SAN RAFAEL',
        observaciones: record.observaciones || null,
      };
      const { error } = pacData.id
        ? await supabase.from('pacientes_gatti').update(payload).eq('id', pacData.id)
        : await supabase.from('pacientes_gatti').insert(payload);
      if (error) {
        showToast(`Guardado local (ejecutá schema_v5_gatti_privado.sql en Supabase: ${error.message})`, 'error');
      }
    }

    setGattiPrivatePatients((prev) =>
      pacData.id
        ? prev.map((x) => (x.id === pacData.id ? record : x))
        : [record, ...prev]
    );
    showToast(`Paciente ${record.apellidoNombre} (${record.obraSocial}) guardado`);
  };

  const deleteGattiPrivatePaciente = async (id) => {
    if (!window.confirm('¿Eliminar este paciente de la base privada?')) return;
    if (isSupabaseConfigured && supabase) {
      await supabase.from('pacientes_gatti').delete().eq('id', id);
    }
    setGattiPrivatePatients((prev) => prev.filter((x) => x.id !== id));
    showToast('Paciente eliminado de la base privada');
  };

  const addGattiObraSocial = async (osName) => {
    const clean = String(osName || '').trim().toUpperCase();
    if (!clean) return;
    const next = Array.from(new Set([...gattiObrasSociales, clean]));
    setGattiObrasSociales(next);
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('configuracion')
        .upsert({ clave: 'gatti_obras_sociales', valor: JSON.stringify(next) }, { onConflict: 'clave' });
    }
    showToast(`Obra social "${clean}" agregada`);
  };

  const findMedico = (id) => medicos.find((m) => m.id === id);

  // --- AUTO-DETECCIÓN DE CIRUGÍA + MEMORIA AL ELEGIR PACIENTE EN PROTOCOLO QUIRÚRGICO ---
  const handleSelectPqSiniestro = (siniestro) => {
    setPqSiniestro(siniestro);
    if (!siniestro) {
      setPqSurgeryBanner(null);
      return;
    }
    const cx = cirugias.find(
      (c) => c.nroSiniestro.trim().toLowerCase() === siniestro.trim().toLowerCase()
    );
    if (!cx) {
      setPqSurgeryBanner({ found: false });
      return;
    }
    setPqCodigoOyt(cx.codigo || '');
    setPqTituloMemoria(cx.tipoCirugia || '');
    if (cx.profesional) {
      const m = medicos.find((doc) => doc.nombre.toUpperCase() === cx.profesional.toUpperCase());
      if (m) setPqMedicoId(m.id);
    }
    const codigosList = String(cx.codigo || '').split('+').map((s) => s.trim()).filter(Boolean);
    const exactMulti = buscarProtocoloEnMemoria(plantillasPq, cx.codigo, cx.tipoCirugia);
    if (exactMulti && (codigosList.length <= 1 || exactMulti.matchType === 'exacto')) {
      setPqForm((prev) => ({
        ...prev,
        fecha: cx.fechaCx || prev.fecha,
        diagPre: exactMulti.plantilla.diagPre || cx.tipoCirugia.toUpperCase(),
        diagPost: exactMulti.plantilla.diagPost || cx.tipoCirugia.toUpperCase(),
        hallazgos: exactMulti.plantilla.hallazgos || '',
        procedimiento: exactMulti.plantilla.procedimiento,
      }));
      setPqSurgeryBanner({
        found: true,
        cirugia: cx,
        memoryHit: true,
        matchType: exactMulti.matchType,
        plantillaTitulo: exactMulti.plantilla.titulo,
      });
      showToast(`Protocolo autocompletado desde Memoria (${exactMulti.plantilla.codigoOyt || 'coincidencia'})`);
    } else if (codigosList.length > 1) {
      // Buscar cada código por separado y combinar los pasos encontrados
      const matches = codigosList
        .map((code) => ({ code, hit: buscarProtocoloEnMemoria(plantillasPq, code, '') }))
        .filter((x) => x.hit);
      if (matches.length > 0) {
        const combinedProc = matches
          .map((m, idx) => `=== TIEMPO ${idx + 1}: ${m.code} — ${m.hit.plantilla.titulo} ===\n${m.hit.plantilla.procedimiento}`)
          .join('\n\n');
        setPqForm((prev) => ({
          ...prev,
          fecha: cx.fechaCx || prev.fecha,
          diagPre: cx.tipoCirugia.replace(/\n/g, ' + ').toUpperCase(),
          diagPost: cx.tipoCirugia.replace(/\n/g, ' + ').toUpperCase(),
          procedimiento: combinedProc,
        }));
        setPqSurgeryBanner({
          found: true,
          cirugia: cx,
          memoryHit: true,
          matchType: 'combinado',
          plantillaTitulo: `Combinado (${matches.map((m) => m.code).join(' + ')})`,
        });
        showToast(`Protocolo combinado desde Memoria para ${matches.length} códigos`);
      } else {
        setPqForm((prev) => ({
          ...prev,
          fecha: cx.fechaCx || prev.fecha,
          diagPre: cx.tipoCirugia.replace(/\n/g, ' + ').toUpperCase(),
          diagPost: cx.tipoCirugia.replace(/\n/g, ' + ').toUpperCase(),
        }));
        setPqSurgeryBanner({ found: true, cirugia: cx, memoryHit: false });
      }
    } else {
      setPqForm((prev) => ({
        ...prev,
        fecha: cx.fechaCx || prev.fecha,
        diagPre: cx.tipoCirugia.toUpperCase(),
        diagPost: cx.tipoCirugia.toUpperCase(),
      }));
      setPqSurgeryBanner({
        found: true,
        cirugia: cx,
        memoryHit: false,
      });
    }
  };

  // Guardar protocolo en Memoria (Aprender)
  const saveProtocoloEnMemoria = async () => {
    const titulo = (pqTituloMemoria || pqForm.diagPost || pqForm.diagPre || '').trim();
    if (!titulo || !pqForm.procedimiento.trim()) {
      showToast('Completá un título/diagnóstico y el procedimiento para guardarlo en memoria', 'error');
      return;
    }
    const nueva = {
      id: 'pq_' + Date.now(),
      codigoOyt: pqCodigoOyt.trim().toUpperCase(),
      titulo,
      diagPre: pqForm.diagPre,
      diagPost: pqForm.diagPost,
      hallazgos: pqForm.hallazgos,
      procedimiento: pqForm.procedimiento,
      usos: 1,
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('plantillas_protocolos').upsert(
        {
          codigo_oyt: nueva.codigoOyt || null,
          titulo: nueva.titulo,
          diag_pre: nueva.diagPre,
          diag_post: nueva.diagPost,
          hallazgos: nueva.hallazgos,
          procedimiento: nueva.procedimiento,
          usos: 1,
        },
        { onConflict: 'titulo' }
      );
      if (error) {
        // Fallback local si todavía no corrieron schema_v2.sql
        setPlantillasPq((prev) => [nueva, ...prev.filter((p) => p.titulo !== titulo)]);
        showToast('Guardado en memoria local (ejecutá schema_v2.sql en Supabase para compartirlo en red)');
        return;
      }
      await fetchAllFromSupabase();
    } else {
      setPlantillasPq((prev) => [nueva, ...prev.filter((p) => p.titulo !== titulo)]);
    }
    showToast('Protocolo aprendido y guardado en Memoria para futuros pacientes');
  };

  const buscarProtocoloOnline = () => {
    const queryBase = pqTituloMemoria || pqForm.diagPost || pqForm.diagPre || 'cirugia traumatologia';
    const q = `protocolo quirurgico tecnica pasos "${queryBase}" ortopedia traumatologia`;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank');
  };

  // Catálogo unificado de ART y Seguros (10 oficiales + agregadas a futuro)
  const artCatalog = useMemo(() => {
    const names = new Set(DEFAULT_ART_CATALOG.map((a) => normalizeArtKey(a.nombre)));
    const extras = (customArts || []).filter((a) => !names.has(normalizeArtKey(a.nombre)));
    return [...DEFAULT_ART_CATALOG, ...extras];
  }, [customArts]);

  const addCustomArt = async (e) => {
    e.preventDefault();
    const cleanName = newArtForm.nombre.trim().toUpperCase();
    if (!cleanName) return showToast('Ingresá el nombre de la ART o Seguro', 'error');
    if (artCatalog.some((a) => normalizeArtKey(a.nombre) === normalizeArtKey(cleanName))) {
      return showToast('Esa ART o Seguro ya existe en el listado', 'error');
    }
    const item = {
      id: 'art_custom_' + Date.now(),
      nombre: cleanName,
      color: newArtForm.color || '#3D5AFE',
      bg: (newArtForm.color || '#3D5AFE') + '18',
      darkBg: false,
      logoUrl: newArtForm.logoUrl || '',
    };
    const next = [...customArts, item];
    setCustomArts(next);
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('configuracion')
        .upsert({ clave: 'custom_arts', valor: JSON.stringify(next) }, { onConflict: 'clave' });
    }
    if (showIngModal) {
      setIngForm((prev) => ({ ...prev, art: item.nombre }));
    }
    setNewArtForm({ nombre: '', color: '#3D5AFE', logoUrl: '' });
    setShowAddArtModal(false);
    showToast(`ART / Seguro "${item.nombre}" agregado al sistema`);
  };

  // Memoria unificada de Empresas + CUIT (ingresos históricos + guardadas)
  
const normalizeMatriculaKey = (mat) =>
  String(mat || '')
    .trim()
    .toUpperCase()
    .replace(/^(M\.?\s*P\.?\s*|MP\s*|MAT\.?\s*|M\.?\s*N\.?\s*)/i, '')
    .replace(/[^A-Z0-9]/g, '');

const normalizeCuitKey = (cuit) => String(cuit || '').replace(/\D/g, '');

const normalizeCanonKey = (val) =>
    String(val || '')
      .trim()
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Z0-9.\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const medicosSistemaCatalog = useMemo(() => {
    const byMat = new Map();
    (medicos || []).forEach((m) => {
      const cleanName = String(m.nombre || '').trim().toUpperCase().replace(/\s+/g, ' ');
      if (!cleanName) return;
      const matKey = normalizeMatriculaKey(m.matricula) || `ID_${m.id}`;
      if (!byMat.has(matKey)) {
        byMat.set(matKey, {
          id: m.id,
          nombre: cleanName,
          matricula: String(m.matricula || '').trim(),
          matKey,
          especialidad: String(m.especialidad || '').trim().toUpperCase(),
        });
      }
    });
    return Array.from(byMat.values()).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [medicos]);

  const medicosMemoriaCatalog = useMemo(() => {
    const hiddenSet = new Set((hiddenMemorias.medico || []).map(normalizeCanonKey));
    return medicosSistemaCatalog
      .map((m) => m.nombre)
      .filter((v) => !hiddenSet.has(normalizeCanonKey(v)));
  }, [medicosSistemaCatalog, hiddenMemorias]);
  const derivacionesMemoriaCatalog = useMemo(() => {
    const map = new Map();
    const register = (raw) => {
      const clean = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
      const key = normalizeCanonKey(clean).replace(/\s+Y\s+/g, ' ').replace(/\s+/g, ' ');
      if (!clean || !key) return;
      if (!map.has(key)) map.set(key, clean);
    };
    (ESPECIALIDADES_LIST || []).forEach(register);
    (medicos || []).forEach((m) => register(m.especialidad));
    const hiddenSet = new Set((hiddenMemorias.derivacion || []).map(normalizeCanonKey));
    return Array.from(map.values())
      .filter((v) => !hiddenSet.has(normalizeCanonKey(v)))
      .sort((a, b) => a.localeCompare(b));
  }, [medicos, hiddenMemorias]);
  const callesMemoriaCatalog = useMemo(() => {
    const map = new Map();
    const register = (raw) => {
      const clean = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
      const key = normalizeCanonKey(clean);
      if (!clean || !key) return;
      if (!map.has(key)) map.set(key, clean);
    };
    (savedCallesMem || []).forEach(register);
    (ingresos || []).forEach((i) => register(i.domicilio));
    const hiddenSet = new Set((hiddenMemorias.calle || []).map(normalizeCanonKey));
    return Array.from(map.values()).filter((v) => !hiddenSet.has(normalizeCanonKey(v))).sort((a, b) => a.localeCompare(b));
  }, [savedCallesMem, ingresos, hiddenMemorias]);

  const rememberIngresoCatalogs = async (ingObj) => {
    const addUnique = async (currentList, rawVal, dbKey, setter) => {
      const clean = String(rawVal || '').trim().toUpperCase().replace(/\s+/g, ' ');
      const key = normalizeCanonKey(clean);
      if (!clean || !key) return;
      const exists = currentList.some((x) => normalizeCanonKey(x) === key);
      if (exists) return;
      const next = [clean, ...currentList];
      setter(next);
      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('configuracion')
          .upsert({ clave: dbKey, valor: JSON.stringify(next) }, { onConflict: 'clave' });
      }
    };

    await addUnique(savedMedicosMem, ingObj.profesional1ra, 'medicos_memoria', setSavedMedicosMem);
    await addUnique(savedMedicosMem, ingObj.profesional, 'medicos_memoria', setSavedMedicosMem);
    await addUnique(savedDerivacionesMem, ingObj.derivacion, 'derivaciones_memoria', setSavedDerivacionesMem);
    await addUnique(savedCallesMem, ingObj.domicilio, 'calles_memoria', setSavedCallesMem);
  };

  const empresasCatalog = useMemo(() => {
    const byCuit = new Map();
    const byName = new Map();
    const hiddenSet = new Set((hiddenMemorias.empresa || []).map(normalizeCanonKey));
    [...(savedEmpresas || []), ...ingresos].forEach((row) => {
      const emp = String(row.empresa || '').trim().toUpperCase().replace(/\s+/g, ' ');
      const cuit = String(row.cuit || '').trim();
      const cuitKey = normalizeCuitKey(cuit);
      const nameKey = normalizeCanonKey(emp);
      if (!emp || !nameKey || hiddenSet.has(nameKey)) return;
      if (cuitKey.length >= 8) {
        if (!byCuit.has(cuitKey)) {
          const item = { empresa: emp, cuit };
          byCuit.set(cuitKey, item);
          byName.set(nameKey, item);
        }
      } else if (!byName.has(nameKey)) {
        byName.set(nameKey, { empresa: emp, cuit });
      }
    });
    return Array.from(new Set([...byCuit.values(), ...byName.values()])).sort((a, b) => a.empresa.localeCompare(b.empresa));
  }, [savedEmpresas, ingresos, hiddenMemorias]);
  const rememberEmpresaCuit = async (empresaName, cuitVal) => {
    const emp = String(empresaName || '').trim().toUpperCase().replace(/\s+/g, ' ');
    const cuit = String(cuitVal || '').trim();
    const cuitKey = normalizeCuitKey(cuit);
    if (!emp) return;
    if (cuitKey.length >= 8) {
      const conflict = empresasCatalog.find(
        (x) => normalizeCuitKey(x.cuit) === cuitKey && normalizeCanonKey(x.empresa) !== normalizeCanonKey(emp)
      );
      if (conflict) {
        showToast(`CUIT ${cuit} ya pertenece a "${conflict.empresa}". No se permiten dos razones sociales con el mismo CUIT.`, 'error');
        return;
      }
    }
    const exists = savedEmpresas.find((x) => normalizeCanonKey(x.empresa) === normalizeCanonKey(emp));
    if (exists && (!cuit || exists.cuit === cuit)) return;
    const next = [
      { empresa: emp, cuit: cuit || exists?.cuit || '' },
      ...savedEmpresas.filter((x) => normalizeCanonKey(x.empresa) !== normalizeCanonKey(emp)),
    ];
    setSavedEmpresas(next);
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('configuracion')
        .upsert({ clave: 'empresas_memoria', valor: JSON.stringify(next) }, { onConflict: 'clave' });
    }
  };
  const getCatalogListByType = (type) => {
    if (type === 'art') {
      return artCatalog.map((a) => ({
        key: a.nombre,
        label: a.nombre,
        sub: a.id?.startsWith('art_custom_') ? 'Personalizada' : 'Oficial',
        isCustom: Boolean(a.id?.startsWith('art_custom_')),
        raw: a,
      }));
    }
    if (type === 'medico') {
      return medicosMemoriaCatalog.map((m) => ({
        key: m,
        label: m,
        sub: savedMedicosMem.some((x) => normalizeCanonKey(x) === normalizeCanonKey(m)) ? 'Guardado en memoria' : 'Del sistema / ingresos',
        isCustom: true,
      }));
    }
    if (type === 'derivacion') {
      return derivacionesMemoriaCatalog.map((d) => ({
        key: d,
        label: d,
        sub: savedDerivacionesMem.some((x) => normalizeCanonKey(x) === normalizeCanonKey(d)) ? 'Guardada en memoria' : 'Base / ingresos',
        isCustom: true,
      }));
    }
    if (type === 'empresa') {
      return empresasCatalog.map((emp) => ({
        key: emp.empresa,
        label: emp.empresa,
        sub: emp.cuit ? `CUIT: ${emp.cuit}` : 'Sin CUIT',
        cuit: emp.cuit || '',
        isCustom: true,
      }));
    }
    if (type === 'calle') {
      return callesMemoriaCatalog.map((c) => ({
        key: c,
        label: c,
        sub: savedCallesMem.some((x) => normalizeCanonKey(x) === normalizeCanonKey(c)) ? 'Guardada en memoria' : 'De ingresos',
        isCustom: true,
      }));
    }
    return [];
  };

  const handleRenameCatalogItem = async (type, oldVal, newValRaw, newCuitRaw = '', targetField = 'profesional') => {
    const cleanNew = String(newValRaw || '').trim().toUpperCase().replace(/\s+/g, ' ');
    if (!cleanNew) return showToast('El nombre no puede quedar vacío', 'error');
    const cleanCuit = String(newCuitRaw || '').trim();

    if (type === 'art') {
      const nextCustom = customArts.map((a) =>
        normalizeArtKey(a.nombre) === normalizeArtKey(oldVal) ? { ...a, nombre: cleanNew } : a
      );
      setCustomArts(nextCustom);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'custom_arts', valor: JSON.stringify(nextCustom) }, { onConflict: 'clave' });
      }
      setIngresos((prev) =>
        prev.map((i) => (normalizeArtKey(i.art) === normalizeArtKey(oldVal) ? { ...i, art: cleanNew } : i))
      );
      if (normalizeArtKey(ingForm.art) === normalizeArtKey(oldVal)) {
        setIngForm((prev) => ({ ...prev, art: cleanNew }));
      }
      showToast(`ART actualizada: ${cleanNew}`);
    } else if (type === 'medico') {
      const nextMem = Array.from(
        new Set([
          cleanNew,
          ...savedMedicosMem.filter((x) => normalizeCanonKey(x) !== normalizeCanonKey(oldVal)),
        ])
      );
      setSavedMedicosMem(nextMem);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'medicos_memoria', valor: JSON.stringify(nextMem) }, { onConflict: 'clave' });
      }
      setIngresos((prev) =>
        prev.map((i) => ({
          ...i,
          profesional1ra: normalizeCanonKey(i.profesional1ra) === normalizeCanonKey(oldVal) ? cleanNew : i.profesional1ra,
          profesional: normalizeCanonKey(i.profesional) === normalizeCanonKey(oldVal) ? cleanNew : i.profesional,
        }))
      );
      const fld = targetField || 'profesional';
      setIngForm((prev) => ({
        ...prev,
        [fld]: normalizeCanonKey(prev[fld]) === normalizeCanonKey(oldVal) ? cleanNew : prev[fld],
      }));
      if ((hiddenMemorias.medico || []).some((h) => normalizeCanonKey(h) === normalizeCanonKey(cleanNew))) {
        await persistHiddenMemorias({ ...hiddenMemorias, medico: (hiddenMemorias.medico || []).filter((h) => normalizeCanonKey(h) !== normalizeCanonKey(cleanNew)) });
      }
      showToast(`Profesional editado: ${cleanNew}`);
    } else if (type === 'derivacion') {
      const nextMem = Array.from(
        new Set([
          cleanNew,
          ...savedDerivacionesMem.filter((x) => normalizeCanonKey(x) !== normalizeCanonKey(oldVal)),
        ])
      );
      setSavedDerivacionesMem(nextMem);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'derivaciones_memoria', valor: JSON.stringify(nextMem) }, { onConflict: 'clave' });
      }
      setIngresos((prev) =>
        prev.map((i) => (normalizeCanonKey(i.derivacion) === normalizeCanonKey(oldVal) ? { ...i, derivacion: cleanNew } : i))
      );
      if (normalizeCanonKey(ingForm.derivacion) === normalizeCanonKey(oldVal)) {
        setIngForm((prev) => ({ ...prev, derivacion: cleanNew }));
      }
      showToast(`Derivación editada: ${cleanNew}`);
    } else if (type === 'empresa') {
      const nextEmp = [
        { empresa: cleanNew, cuit: cleanCuit },
        ...savedEmpresas.filter((x) => normalizeCanonKey(x.empresa) !== normalizeCanonKey(oldVal)),
      ];
      setSavedEmpresas(nextEmp);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'empresas_memoria', valor: JSON.stringify(nextEmp) }, { onConflict: 'clave' });
      }
      setIngresos((prev) =>
        prev.map((i) =>
          normalizeCanonKey(i.empresa) === normalizeCanonKey(oldVal)
            ? { ...i, empresa: cleanNew, cuit: cleanCuit || i.cuit }
            : i
        )
      );
      if (normalizeCanonKey(ingForm.empresa) === normalizeCanonKey(oldVal)) {
        setIngForm((prev) => ({ ...prev, empresa: cleanNew, cuit: cleanCuit || prev.cuit }));
      }
      showToast(`Empresa editada: ${cleanNew}`);
    } else if (type === 'calle') {
      const nextMem = Array.from(
        new Set([
          cleanNew,
          ...savedCallesMem.filter((x) => normalizeCanonKey(x) !== normalizeCanonKey(oldVal)),
        ])
      );
      setSavedCallesMem(nextMem);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'calles_memoria', valor: JSON.stringify(nextMem) }, { onConflict: 'clave' });
      }
      setIngresos((prev) =>
        prev.map((i) => (normalizeCanonKey(i.domicilio) === normalizeCanonKey(oldVal) ? { ...i, domicilio: cleanNew } : i))
      );
      if (normalizeCanonKey(ingForm.domicilio) === normalizeCanonKey(oldVal)) {
        setIngForm((prev) => ({ ...prev, domicilio: cleanNew }));
      }
      showToast(`Calle editada: ${cleanNew}`);
    }

    setCatalogManageModal((prev) => (prev ? { ...prev, editingKey: null, editValue: '', editCuit: '' } : null));
  };

  const handleDeleteCatalogItem = async (type, valToRemove, targetField = 'profesional') => {
    const canonTarget = normalizeCanonKey(valToRemove);
    if (type === 'art') {
      const nextCustom = customArts.filter((a) => normalizeArtKey(a.nombre) !== normalizeArtKey(valToRemove));
      setCustomArts(nextCustom);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'custom_arts', valor: JSON.stringify(nextCustom) }, { onConflict: 'clave' });
      }
      if (normalizeArtKey(ingForm.art) === normalizeArtKey(valToRemove)) {
        setIngForm((prev) => ({ ...prev, art: DEFAULT_ART_CATALOG[0]?.nombre || 'ANDINA ART' }));
      }
      showToast(`ART "${valToRemove}" quitada de personalizadas`);
    } else if (type === 'medico') {
      const nextMem = savedMedicosMem.filter((x) => normalizeCanonKey(x) !== canonTarget);
      setSavedMedicosMem(nextMem);
      const nextHidden = {
        ...hiddenMemorias,
        medico: Array.from(new Set([...(hiddenMemorias.medico || []), valToRemove])),
      };
      await persistHiddenMemorias(nextHidden);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'medicos_memoria', valor: JSON.stringify(nextMem) }, { onConflict: 'clave' });
      }
      const fld = targetField || 'profesional';
      if (normalizeCanonKey(ingForm[fld]) === canonTarget) {
        setIngForm((prev) => ({ ...prev, [fld]: '' }));
      }
      if (catalogManageModal?.editingKey === valToRemove) {
        setCatalogManageModal((prev) => (prev ? { ...prev, editingKey: null, editValue: '', editCuit: '' } : null));
      }
      showToast(`"${valToRemove}" borrado de la memoria`);
    } else if (type === 'derivacion') {
      const nextMem = savedDerivacionesMem.filter((x) => normalizeCanonKey(x) !== canonTarget);
      setSavedDerivacionesMem(nextMem);
      const nextHidden = {
        ...hiddenMemorias,
        derivacion: Array.from(new Set([...(hiddenMemorias.derivacion || []), valToRemove])),
      };
      await persistHiddenMemorias(nextHidden);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'derivaciones_memoria', valor: JSON.stringify(nextMem) }, { onConflict: 'clave' });
      }
      if (normalizeCanonKey(ingForm.derivacion) === canonTarget) {
        setIngForm((prev) => ({ ...prev, derivacion: '' }));
      }
      showToast(`"${valToRemove}" borrada de la memoria`);
    } else if (type === 'empresa') {
      const nextEmp = savedEmpresas.filter((x) => normalizeCanonKey(x.empresa) !== canonTarget);
      setSavedEmpresas(nextEmp);
      const nextHidden = {
        ...hiddenMemorias,
        empresa: Array.from(new Set([...(hiddenMemorias.empresa || []), valToRemove])),
      };
      await persistHiddenMemorias(nextHidden);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'empresas_memoria', valor: JSON.stringify(nextEmp) }, { onConflict: 'clave' });
      }
      if (normalizeCanonKey(ingForm.empresa) === canonTarget) {
        setIngForm((prev) => ({ ...prev, empresa: '', cuit: '' }));
      }
      showToast(`Empresa "${valToRemove}" borrada de la memoria`);
    } else if (type === 'calle') {
      const nextMem = savedCallesMem.filter((x) => normalizeCanonKey(x) !== canonTarget);
      setSavedCallesMem(nextMem);
      const nextHidden = {
        ...hiddenMemorias,
        calle: Array.from(new Set([...(hiddenMemorias.calle || []), valToRemove])),
      };
      await persistHiddenMemorias(nextHidden);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('configuracion').upsert({ clave: 'calles_memoria', valor: JSON.stringify(nextMem) }, { onConflict: 'clave' });
      }
      if (normalizeCanonKey(ingForm.domicilio) === canonTarget) {
        setIngForm((prev) => ({ ...prev, domicilio: '' }));
      }
      showToast(`Calle "${valToRemove}" borrada de la memoria`);
    }
  };
  const handleSaveNewMemoryCatalogItem = async (e) => {
    e.preventDefault();
    if (!memoryAddModal) return;
    const { type, targetField, value, cuit } = memoryAddModal;
    const clean = String(value || '').trim().toUpperCase().replace(/\s+/g, ' ');
    if (!clean) return;

    if (type === 'medico') {
      const exists = medicosMemoriaCatalog.find((m) => normalizeCanonKey(m) === normalizeCanonKey(clean));
      const finalVal = exists || clean;
      if (!exists) {
        const next = [clean, ...savedMedicosMem];
        setSavedMedicosMem(next);
        if (isSupabaseConfigured && supabase) {
          await supabase.from('configuracion').upsert({ clave: 'medicos_memoria', valor: JSON.stringify(next) }, { onConflict: 'clave' });
        }
      }
      setIngForm((prev) => ({ ...prev, [targetField || 'profesional']: finalVal }));
      showToast(exists ? `Ya existía en memoria: ${exists}` : `Médico "${clean}" agregado a memoria`);
    } else if (type === 'derivacion') {
      const exists = derivacionesMemoriaCatalog.find((d) => normalizeCanonKey(d) === normalizeCanonKey(clean));
      const finalVal = exists || clean;
      if (!exists) {
        const next = [clean, ...savedDerivacionesMem];
        setSavedDerivacionesMem(next);
        if (isSupabaseConfigured && supabase) {
          await supabase.from('configuracion').upsert({ clave: 'derivaciones_memoria', valor: JSON.stringify(next) }, { onConflict: 'clave' });
        }
      }
      setIngForm((prev) => ({ ...prev, derivacion: finalVal }));
      showToast(exists ? `Ya existía en memoria: ${exists}` : `Derivación "${clean}" agregada a memoria`);
    } else if (type === 'calle') {
      const exists = callesMemoriaCatalog.find((c) => normalizeCanonKey(c) === normalizeCanonKey(clean));
      const finalVal = exists || clean;
      if (!exists) {
        const next = [clean, ...savedCallesMem];
        setSavedCallesMem(next);
        if (isSupabaseConfigured && supabase) {
          await supabase.from('configuracion').upsert({ clave: 'calles_memoria', valor: JSON.stringify(next) }, { onConflict: 'clave' });
        }
      }
      setIngForm((prev) => ({ ...prev, domicilio: finalVal }));
      showToast(exists ? `Ya existía en memoria: ${exists}` : `Calle "${clean}" agregada a memoria`);
    } else if (type === 'empresa') {
      const exists = empresasCatalog.find((emp) => normalizeCanonKey(emp.empresa) === normalizeCanonKey(clean));
      const finalEmp = exists ? exists.empresa : clean;
      const finalCuit = String(cuit || '').trim() || exists?.cuit || '';
      await rememberEmpresaCuit(finalEmp, finalCuit);
      setIngForm((prev) => ({ ...prev, empresa: finalEmp, cuit: finalCuit }));
      showToast(exists ? `Empresa actualizada: ${finalEmp}` : `Empresa "${finalEmp}" agregada a memoria`);
    }
    setMemoryAddModal(null);
  };

  // Detección de DNI en memoria al cargar un nuevo ingreso
  const cleanDniDigits = (d) => String(d || '').replace(/\D/g, '');

  const handleDniChangeWithMemory = (rawDni) => {
    const digits = cleanDniDigits(rawDni).slice(0, 8);
    const padded8 = digits ? digits.padStart(8, '0') : '';
    if (!editingIng && digits.length >= 7) {
      const matches = ingresos.filter((x) => {
        const xDig = cleanDniDigits(x.dni);
        return xDig === digits || (xDig && xDig.padStart(8, '0') === padded8);
      });
      setDniMemoryMatches(matches);
      if (matches.length > 0) {
        const last = matches[0];
        setIngForm((prev) => ({
          ...prev,
          dni: digits,
          apellidoNombre: last.apellidoNombre || prev.apellidoNombre,
          sexo: last.sexo || prev.sexo,
          fechaNac: last.fechaNac || prev.fechaNac,
          telefono: last.telefono || prev.telefono,
          telFijo: last.telFijo || prev.telFijo,
          domicilio: last.domicilio || prev.domicilio,
          nro: last.nro || prev.nro,
          piso: last.piso || prev.piso,
          dpto: last.dpto || prev.dpto,
          localidad: last.localidad || prev.localidad,
          provincia: last.provincia || prev.provincia,
          cp: last.cp || prev.cp,
          empresa: last.empresa || prev.empresa,
          cuit: last.cuit || prev.cuit,
          art: last.art || prev.art,
        }));
        return;
      }
    } else {
      setDniMemoryMatches([]);
    }
    setIngForm((prev) => ({ ...prev, dni: digits }));
  };

  const handleEmpresaInput = (val) => {
    const upper = val.toUpperCase();
    const exact = empresasCatalog.find((e) => e.empresa === upper.trim());
    setIngForm((prev) => ({
      ...prev,
      empresa: upper,
      cuit: exact?.cuit ? exact.cuit : prev.cuit,
    }));
    setShowEmpresaSuggestions(true);
  };

  const handleCuitInput = (val) => {
    const clean = val.replace(/\D/g, '');
    const exact =
      clean.length >= 8
        ? empresasCatalog.find((e) => String(e.cuit || '').replace(/\D/g, '') === clean)
        : null;
    setIngForm((prev) => ({
      ...prev,
      cuit: val,
      empresa: exact?.empresa ? exact.empresa : prev.empresa,
    }));
  };

  // Dashboard KPIs
  const kpis = useMemo(() => {
    const porArt = {};
    ingresos.forEach((i) => {
      porArt[i.art] = (porArt[i.art] || 0) + 1;
    });
    return {
      totalIngresos: ingresos.length,
      activos: ingresos.filter((i) => i.estado !== 'ALTA').length,
      cxRealizadas: cirugias.filter((c) => c.cxEstado === 'REALIZADA').length,
      cxAutorizadas: cirugias.filter((c) => c.estado === 'AUTORIZADA').length,
      cxPendientes: cirugias.filter((c) => c.estado === 'PENDIENTE').length,
      totalEspecialistas: especialistas.length,
      porArt: Object.entries(porArt).sort((a, b) => b[1] - a[1]),
    };
  }, [ingresos, cirugias, especialistas]);

  // --- CRUD INGRESOS (CON VALIDACIÓN DE DNI ÚNICO Y MEMORIA DE PACIENTE + EMPRESA/CUIT) ---
  const openNewIngreso = () => {
    setEditingIng(null);
    setDniMemoryMatches([]);
    setUpdatePrevDniAddress(true);
    setIngForm({ ...EMPTY_INGRESO, art: artCatalog[0]?.nombre || 'ANDINA ART' });
    setShowIngModal(true);
  };
  const openEditIngreso = (item) => {
    setEditingIng(item.id);
    setDniMemoryMatches([]);
    setIngForm(item);
    setShowIngModal(true);
  };

  const saveIngreso = async (e) => {
    e.preventDefault();
    const sinTrim = sanitizeSiniestroInput(ingForm.nroSiniestro);
    const hcFormatted = formatHc8(ingForm.hc);
    const dniDigits = cleanDniDigits(ingForm.dni).slice(0, 8);
    if (!sinTrim || !ingForm.apellidoNombre || !dniDigits) {
      return showToast('Completá N° de Siniestro, DNI y Apellido y Nombre', 'error');
    }
    if (dniDigits.length < 7) {
      return showToast('El DNI debe tener al menos 7 dígitos (se completa a 8 con ceros a la izquierda)', 'error');
    }
    const dniFormatted8 = dniDigits.padStart(8, '0');
    const ingFormNormalized = { ...ingForm, nroSiniestro: sinTrim, hc: hcFormatted, dni: dniFormatted8 };

    // 1. Verificar duplicado estricto de N° de Siniestro (son únicos, no pueden repetirse)
    const normSin = (v) => String(v || '').trim().replace(/^0+/, '').toLowerCase();
    const dupSin = ingresos.find(
      (i) =>
        i.id !== editingIng &&
        (String(i.nroSiniestro || '').trim().toLowerCase() === sinTrim.toLowerCase() ||
          (normSin(i.nroSiniestro) && normSin(i.nroSiniestro) === normSin(sinTrim)))
    );
    if (dupSin) {
      return showToast(
        `ERROR: El N° de Siniestro ${sinTrim} ya existe y es único (pertenece a ${dupSin.apellidoNombre}). No se puede repetir.`,
        'error'
      );
    }

    // 1b. Regla estricta: 1 CUIT = 1 Razón Social (no permitir dos nombres distintos con el mismo CUIT)
    const cuitKey = normalizeCuitKey(ingForm.cuit);
    if (cuitKey.length >= 8) {
      const empCanon = normalizeCanonKey(ingForm.empresa);
      const conflictCuit = empresasCatalog.find(
        (e) => normalizeCuitKey(e.cuit) === cuitKey && normalizeCanonKey(e.empresa) !== empCanon
      );
      if (conflictCuit) {
        return showToast(
          `ERROR: El CUIT ${ingForm.cuit} ya está asignado a "${conflictCuit.empresa}". No puede haber dos razones sociales con el mismo CUIT.`,
          'error'
        );
      }
    }

    // 2. Verificar DNI existente (no duplicar paciente / dirección)
    const sameDniRecords = ingresos.filter(
      (i) => i.id !== editingIng && formatDni8(i.dni) === dniFormatted8
    );

    if (sameDniRecords.length > 0) {
      if (editingIng) {
        return showToast(
          `El DNI ${ingForm.dni} ya pertenece a otro registro (${sameDniRecords[0].apellidoNombre}). No se permite duplicar DNI.`,
          'error'
        );
      }
      // Si es un nuevo siniestro para un DNI ya existente en memoria, pedir confirmación explícita
      const okNewCase = window.confirm(
        `El DNI ${ingForm.dni} ya está cargado en el sistema a nombre de ${sameDniRecords[0].apellidoNombre} (${sameDniRecords.length} siniestro(s) anterior(es)).\n\n¿Confirmás que estás cargando un NUEVO SINIESTRO (${sinTrim}) para este mismo paciente?`
      );
      if (!okNewCase) return;
    }

    if (isSupabaseConfigured && supabase) {
      const payload = ingresoToDb(ingFormNormalized);
      const { data: savedRow, error } = editingIng
        ? await supabase.from('ingresos').update(payload).eq('id', editingIng).select().single()
        : await supabase.from('ingresos').insert(payload).select().single();
      if (error) return showToast(`Error: ${error.message}`, 'error');
      if (savedRow) {
        const mappedSaved = dbToIngreso(savedRow);
        setIngresos((prev) =>
          editingIng
            ? prev.map((x) => (x.id === editingIng ? mappedSaved : x))
            : [mappedSaved, ...prev.filter((x) => x.id !== mappedSaved.id)]
        );
      }

      // Sincronizar teléfono y dirección en registros previos del mismo DNI si está tildado
      if (!editingIng && sameDniRecords.length > 0 && updatePrevDniAddress) {
        for (const prevRec of sameDniRecords) {
          await supabase
            .from('ingresos')
            .update({
              telefono: ingForm.telefono || prevRec.telefono || null,
              tel_fijo: ingForm.telFijo || prevRec.telFijo || null,
              domicilio_calle: ingForm.domicilio || prevRec.domicilio || null,
              domicilio_nro: ingForm.nro || prevRec.nro || null,
              domicilio_piso: ingForm.piso || prevRec.piso || '-',
              domicilio_dpto: ingForm.dpto || prevRec.dpto || '-',
              localidad: ingForm.localidad || prevRec.localidad || 'SAN RAFAEL',
              provincia: ingForm.provincia || prevRec.provincia || 'MENDOZA',
              cp: ingForm.cp || prevRec.cp || '5600',
            })
            .eq('id', prevRec.id);
        }
      }
      await fetchAllFromSupabase();
      showToast(editingIng ? 'Ingreso actualizado' : 'Ingreso guardado en la nube');
    } else {
      setIngresos((prev) => {
        const updated = prev.map((i) => {
          if (i.id === editingIng) return { ...ingFormNormalized, id: editingIng };
          if (!editingIng && cleanDniDigits(i.dni) === dniDigits && updatePrevDniAddress) {
            return {
              ...i,
              telefono: ingForm.telefono || i.telefono,
              telFijo: ingForm.telFijo || i.telFijo,
              domicilio: ingForm.domicilio || i.domicilio,
              nro: ingForm.nro || i.nro,
              piso: ingForm.piso || i.piso,
              dpto: ingForm.dpto || i.dpto,
              localidad: ingForm.localidad || i.localidad,
              provincia: ingForm.provincia || i.provincia,
              cp: ingForm.cp || i.cp,
            };
          }
          return i;
        });
        return editingIng ? updated : [{ ...ingFormNormalized, id: 'ing_' + Date.now() }, ...updated];
      });
      showToast('Ingreso guardado');
    }

    // Guardar empresa y CUIT en memoria automática
    if (ingForm.empresa) {
      await rememberEmpresaCuit(ingForm.empresa, ingForm.cuit);
    }
    await rememberIngresoCatalogs(ingFormNormalized);
    setShowIngModal(false);
  };

  const deleteIngreso = async (id) => {
    if (!window.confirm('¿Dar de baja este ingreso? Quedará registrado en el historial de auditoría.')) return;
    if (isSupabaseConfigured && supabase) {
      // Intentar soft-delete primero; si una política RLS antigua bloquea el UPDATE con deleted_at, hacer delete directo
      const { error: softErr } = await supabase
        .from('ingresos')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);
      if (softErr) {
        const { error: hardErr } = await supabase
          .from('ingresos')
          .delete()
          .eq('id', id);
        if (hardErr) {
          return showToast(`Error RLS al borrar: ${softErr.message}. Ejecutá fix_rls_ingresos_perfiles.sql en Supabase.`, 'error');
        }
      }
      setIngresos((prev) => prev.filter((x) => x.id !== id));
      await fetchAllFromSupabase();
    } else {
      setIngresos((prev) => prev.filter((x) => x.id !== id));
    }
    showToast('Ingreso dado de baja');
  };

  const handleCreateIngresosFromPmi = async (drafts) => {
    let createdCount = 0;
    for (const draft of drafts) {
      const sinTrim = sanitizeSiniestroInput(
        draft.nroSiniestro || `PMI-${Date.now().toString().slice(-6)}`
      );
      const hcFormatted = formatHc8(draft.hc || '');
      const dniDigits = formatDni8(draft.dni || '') || '00000000';
      const normalized = {
        ...EMPTY_INGRESO,
        ...draft,
        nroSiniestro: sinTrim,
        hc: hcFormatted,
        dni: dniDigits,
        apellidoNombre: (draft.apellidoNombre || 'PACIENTE PMI').trim().toUpperCase(),
      };
      if (isSupabaseConfigured && supabase) {
        const { data: savedRow, error } = await supabase
          .from('ingresos')
          .insert(ingresoToDb(normalized))
          .select()
          .single();
        if (!error && savedRow) {
          setIngresos((prev) => [dbToIngreso(savedRow), ...prev]);
          createdCount++;
        } else if (error) {
          showToast(`Error al guardar ${normalized.apellidoNombre}: ${error.message}`, 'error');
        }
      } else {
        setIngresos((prev) => [
          { ...normalized, id: `ing_${Date.now()}_${createdCount}` },
          ...prev,
        ]);
        createdCount++;
      }
    }
    if (createdCount > 0) {
      showToast(`Se crearon ${createdCount} ingreso(s) desde PMI`);
    }
  };

  // --- DAR DE ALTA PACIENTE (AUTOMÁTICO DESDE INGRESOS O DESDE ALTA MÉDICA SRT) ---
  const darDeAltaPaciente = async (ingresoObj, silent = false) => {
    if (!ingresoObj) return;
    if (ingresoObj.estado === 'ALTA') {
      if (!silent) showToast(`${ingresoObj.apellidoNombre} ya figura de ALTA`);
      return;
    }
    if (!silent) {
      const ok = window.confirm(
        `¿Confirmás el ALTA MÉDICA de ${ingresoObj.apellidoNombre} (Siniestro ${ingresoObj.nroSiniestro})?`
      );
      if (!ok) return;
    }

    setIngresos((prev) =>
      prev.map((x) => (x.id === ingresoObj.id ? { ...x, estado: 'ALTA' } : x))
    );

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('ingresos')
        .update({ estado: 'ALTA' })
        .eq('id', ingresoObj.id);
      if (error) {
        showToast(`Error al registrar alta: ${error.message}`, 'error');
        return;
      }
      await fetchAllFromSupabase();
    }
    showToast(`✓ Paciente ${ingresoObj.apellidoNombre} dado de ALTA`);
  };

  // --- CRUD CIRUGÍAS (Soporta múltiples códigos OYT en UNA sola cirugía) ---
  const saveCirugia = async (e) => {
    e.preventDefault();
    const tienePracticas = cxPracticas.length > 0;
    const finalTipo = tienePracticas
      ? cxPracticas.map((p, idx) => `${idx + 1}) [${p.codigoFmt || p.codigo}] ${p.descripcion}`).join('\n')
      : cxForm.tipoCirugia;
    const finalCodigo = tienePracticas
      ? cxPracticas.map((p) => p.codigo).join(' + ')
      : cxForm.codigo;
    const finalCodigoSist = tienePracticas
      ? cxPracticas.map((p) => p.codigoSist).filter(Boolean).join(' + ')
      : cxForm.codigoSist;
    const finalComplejidad = tienePracticas
      ? cxPracticas.map((p) => p.complejidad).filter(Boolean).join(' + ')
      : cxForm.complejidad;

    if (!cxForm.nroSiniestro || !finalTipo) {
      return showToast('Ingresá N° Siniestro y al menos una práctica quirúrgica', 'error');
    }

    const payloadCx = {
      ...cxForm,
      tipoCirugia: finalTipo,
      codigo: finalCodigo,
      codigoSist: finalCodigoSist,
      complejidad: finalComplejidad,
    };

    const ing = findIngreso(payloadCx.nroSiniestro);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cirugias').insert(cirugiaToDb(payloadCx, ing?.id));
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => [{ ...payloadCx, id: 'cx_' + Date.now() }, ...prev]);
    }
    setCxPracticas([]);
    setCxForm((prev) => ({ ...prev, tipoCirugia: '', codigo: '', codigoSist: '', complejidad: '', ortopedia: '' }));
    setShowCxModal(false);
    showToast(tienePracticas && cxPracticas.length > 1 ? `Cirugía guardada con ${cxPracticas.length} códigos en un solo registro` : 'Cirugía guardada');
  };

  const updateCxEstado = async (id, nuevoEstado) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cirugias').update({ estado_autorizacion: nuevoEstado }).eq('id', id);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => prev.map((c) => (c.id === id ? { ...c, estado: nuevoEstado } : c)));
    }
    showToast(`Autorización: ${nuevoEstado}`);
  };

  const updateCxRealizada = async (id, val) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cirugias').update({ cx_estado: val }).eq('id', id);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => prev.map((c) => (c.id === id ? { ...c, cxEstado: val } : c)));
    }
  };

  const updateCxOrtopedia = async (id, ortopediaNombre) => {
    const cleanOrt = ortopediaNombre ? String(ortopediaNombre).trim().toUpperCase() : '';
    if (cleanOrt) {
      const nextOrtList = Array.from(new Set([cleanOrt, ...savedOrtopedias]));
      setSavedOrtopedias(nextOrtList);
      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('configuracion')
          .upsert({ clave: 'ortopedias_memoria', valor: JSON.stringify(nextOrtList) }, { onConflict: 'clave' });
      }
    }
    setCirugias((prev) => prev.map((c) => (c.id === id ? { ...c, ortopedia: cleanOrt } : c)));
    setSobreCirugia((prev) => (prev && prev.id === id ? { ...prev, ortopedia: cleanOrt } : prev));
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('cirugias')
        .update({ ortopedia: cleanOrt || null })
        .eq('id', id);
      if (error) {
        showToast(`Actualizado en vista (SQL ortopedia: ${error.message})`, 'error');
        return;
      }
      await fetchAllFromSupabase();
    }
    showToast(cleanOrt ? `Ortopedia asignada y guardada en memoria: ${cleanOrt}` : 'Ortopedia actualizada');
  };

  const deleteCirugia = async (id) => {
    if (!window.confirm('¿Dar de baja esta cirugía? Quedará registrada en el historial de auditoría.')) return;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('cirugias')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => prev.filter((c) => c.id !== id));
    }
    showToast('Cirugía dada de baja');
  };

  const openAuditLog = async () => {
    setShowAuditModal(true);
    if (!isSupabaseConfigured || !supabase) return;
    setLoadingAudit(true);
    try {
      const { data, error } = await supabase
        .from('audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      setAuditLogs(data || []);
    } catch (err) {
      showToast(`Error al cargar auditoría: ${err.message}`, 'error');
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleExportExcel = (e) => {
    if (e) e.preventDefault();
    const { art, dateFrom, dateTo, onlyActivos } = exportFilter;
    const matchArt = (artName) =>
      art === 'TODAS' || normalizeArtKey(artName) === normalizeArtKey(art);

    const inRange = (isoDate) => {
      if (!dateFrom && !dateTo) return true;
      if (!isoDate) return false;
      if (dateFrom && isoDate < dateFrom) return false;
      if (dateTo && isoDate > dateTo) return false;
      return true;
    };

    const filteredIng = ingresos.filter((i) => {
      if (!matchArt(i.art)) return false;
      if (onlyActivos && i.estado === 'ALTA') return false;
      return inRange(i.fechaAtencion || i.fechaSiniestro);
    });

    const filteredCx = cirugias.filter((c) => {
      const ing = findIngreso(c.nroSiniestro);
      if (!matchArt(ing?.art)) return false;
      return inRange(c.fechaCx || c.solicitada);
    });

    const filteredEsp = especialistas.filter((sp) => {
      const ing = findIngreso(sp.nroSiniestro);
      if (!matchArt(ing?.art)) return false;
      return inRange(sp.fechaAtencion);
    });

    exportReportToExcel({
      artFilter: art,
      dateFrom,
      dateTo,
      ingresos: filteredIng,
      cirugias: filteredCx,
      especialistas: filteredEsp,
      findIngreso,
    });

    setShowExportModal(false);
    showToast(
      `Excel exportado (${filteredIng.length} ingresos, ${filteredCx.length} cirugías, ${filteredEsp.length} especialistas)`
    );
  };

  const triggerEcgFromSurgery = (cx) => {
    setEcgSiniestro(cx.nroSiniestro);
    setEcgForm((prev) => ({
      ...prev,
      fecha: new Date().toISOString().slice(0, 10),
      medicoTratante: cx.profesional || prev.medicoTratante,
      practicaIndicada: cx.tipoCirugia || prev.practicaIndicada,
    }));
    setActiveTab('ecg');
    showToast('ECG precargado desde cirugía autorizada');
  };

  const emitirEcgYRegistrarCardio = async () => {
    const ing = findIngreso(ecgSiniestro);
    if (!ing) return showToast('El N° de Siniestro no existe en Ingresos', 'error');
    const medicoCardio = findMedico(ecgMedicoId)?.nombre || 'DR. MORA';
    if (isSupabaseConfigured && supabase) {
      const { data: ctrl, error } = await supabase
        .from('controles_especialistas')
        .insert({
          ingreso_id: ing.id, nro_siniestro: ing.nroSiniestro, especialidad: 'CARDIOLOGIA',
          fecha_atencion: ecgForm.fecha, profesional: medicoCardio, estado: 'REALIZADO',
          observaciones: `ECG Prequirúrgico — ${ecgForm.conclusion || 'Emitido'}`,
        })
        .select().single();
      if (error) return showToast(`Error: ${error.message}`, 'error');
      await supabase.from('informes_ecg').insert({
        ingreso_id: ing.id, control_cardiologia_id: ctrl?.id || null, nro_siniestro: ing.nroSiniestro,
        fecha_informe: ecgForm.fecha, medico_tratante: ecgForm.medicoTratante,
        practica_indicada: ecgForm.practicaIndicada, aspectos_tecnicos_satisfactorios: ecgForm.tecnicosSatisfactorios,
        frecuencia: ecgForm.frecuencia, ritmo_sinusal: ecgForm.ritmoSinusal, ritmo_otro: ecgForm.ritmoOtro,
        pr_seg: ecgForm.pr, onda_p: ecgForm.ondaP, qrs_seg: ecgForm.qrs, qt_seg: ecgForm.qt,
        eje_qrs: ecgForm.ejeQrs, observaciones: ecgForm.observaciones, conclusion: ecgForm.conclusion,
        cardiologo_id: ecgMedicoId || null,
      });
      fetchAllFromSupabase();
    } else {
      setEspecialistas((prev) => [
        { id: 'esp_' + Date.now(), nroSiniestro: ing.nroSiniestro, especialidad: 'CARDIOLOGIA', fechaAtencion: ecgForm.fecha, profesional: medicoCardio, estado: 'REALIZADO', observaciones: `ECG Prequirúrgico — ${ecgForm.conclusion}` },
        ...prev,
      ]);
    }
    showToast(`ECG guardado y cargado en Cardiología (${medicoCardio})`);
  };

  // Sincronizar los 668 códigos OYT a Supabase
  const syncNomencladorToSupabase = async () => {
    if (!isSupabaseConfigured || !supabase) return showToast('Conectá Supabase primero', 'error');
    setLoadingDb(true);
    try {
      const rows = NOMENCLADOR_OYT_6TA.map((p) => ({
        codigo_oyt: p.codigo,
        codigo_sistema: p.codigoSist || null,
        descripcion: p.descripcion,
        complejidad: p.complejidad,
      }));
      const { error } = await supabase.from('nomenclador_oyt').upsert(rows, { onConflict: 'codigo_oyt' });
      if (error) throw error;
      showToast(`¡Listo! Se sincronizaron los ${rows.length} códigos del NUN 6ta Ed. en Supabase`);
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    } finally {
      setLoadingDb(false);
    }
  };

  // CRUD Especialistas (Crear, Modificar y Eliminar)
  const openNewEspecialista = () => {
    setEditingEsp(null);
    setEspForm({
      nroSiniestro: ingresos[0]?.nroSiniestro || '',
      especialidad: 'CARDIOLOGIA',
      fechaAtencion: new Date().toISOString().slice(0, 10),
      profesional: medicos[0]?.nombre || 'DR. MORA',
      estado: 'PENDIENTE',
      observaciones: '',
    });
    setShowEspModal(true);
  };

  const openEditEspecialista = (item) => {
    setEditingEsp(item.id);
    setEspForm({
      nroSiniestro: item.nroSiniestro || '',
      especialidad: item.especialidad || 'CARDIOLOGIA',
      fechaAtencion: item.fechaAtencion || new Date().toISOString().slice(0, 10),
      profesional: item.profesional || 'DR. MORA',
      estado: item.estado || 'PENDIENTE',
      observaciones: item.observaciones || '',
    });
    setShowEspModal(true);
  };

  const saveEspecialista = async (e) => {
    e.preventDefault();
    if (!espForm.nroSiniestro) return;
    const ing = findIngreso(espForm.nroSiniestro);
    const payload = {
      ingreso_id: ing?.id || null,
      nro_siniestro: espForm.nroSiniestro,
      especialidad: espForm.especialidad,
      fecha_atencion: espForm.fechaAtencion,
      profesional: espForm.profesional,
      estado: espForm.estado,
      observaciones: espForm.observaciones,
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = editingEsp
        ? await supabase.from('controles_especialistas').update(payload).eq('id', editingEsp)
        : await supabase.from('controles_especialistas').insert(payload);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      await fetchAllFromSupabase();
    } else {
      setEspecialistas((prev) =>
        editingEsp
          ? prev.map((x) => (x.id === editingEsp ? { ...espForm, id: editingEsp, ingresoId: ing?.id || null } : x))
          : [{ ...espForm, id: 'esp_' + Date.now(), ingresoId: ing?.id || null }, ...prev]
      );
    }
    setShowEspModal(false);
    setEditingEsp(null);
    showToast(editingEsp ? 'Control de especialista actualizado' : 'Control cargado en Especialistas');
  };

  const updateEspecialistaEvolucion = async (item, nuevoEstado, notaExtra = '') => {
    const cleanObs = notaExtra
      ? [item.observaciones, notaExtra].filter(Boolean).join(' · ')
      : item.observaciones;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('controles_especialistas')
        .update({ estado: nuevoEstado, observaciones: cleanObs })
        .eq('id', item.id);
      if (error) return showToast(`Error al actualizar estado: ${error.message}`, 'error');
      await fetchAllFromSupabase();
    } else {
      setEspecialistas((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, estado: nuevoEstado, observaciones: cleanObs } : x))
      );
    }
    showToast(`Evolución marcada como: ${nuevoEstado}`);
  };

  const exportEspecialistasPendientesAgente = () => {
    const pendientes = filteredEspecialistas
      .filter((e) => e.estado !== 'EVOLUCION CARGADA' && e.estado !== 'REALIZADO')
      .map((e) => {
        const ing = findIngreso(e.nroSiniestro);
        const canal = getCanalVerificacionArt(ing?.art);
        return {
          id: e.id,
          nro_siniestro: e.nroSiniestro,
          dni: ing?.dni || '',
          paciente: ing?.apellidoNombre || '',
          art: ing?.art || '',
          especialidad: e.especialidad,
          profesional: e.profesional,
          fecha_atencion: e.fechaAtencion,
          estado_actual: e.estado,
          canal_verificacion: canal.tipo,
          portal_conexia: canal.portal,
        };
      });
    const blob = new Blob([JSON.stringify(pendientes, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cola_agente_especialistas_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Cola exportada para el agente (${pendientes.length} pendientes)`);
  };

  const deleteEspecialista = async (id) => {
    if (!window.confirm('¿Eliminar este control con especialista?')) return;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('controles_especialistas').delete().eq('id', id);
      if (error) return showToast(`Error al eliminar: ${error.message}`, 'error');
      await fetchAllFromSupabase();
    } else {
      setEspecialistas((prev) => prev.filter((x) => x.id !== id));
    }
    showToast('Control eliminado');
  };

  // Logo y Firmas (con compresión automática para evitar fallos en Supabase)
  const handleFileToDataUrl = async (file, cb) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 550, 0.85);
      cb(dataUrl);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => cb(String(ev.target?.result || ''));
      reader.readAsDataURL(file);
    }
  };

  const savePinMedico = async (medicoId, pin) => {
    setMedicos((prev) => prev.map((x) => (x.id === medicoId ? { ...x, pinAcceso: pin } : x)));
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('medicos').update({ pin_acceso: pin }).eq('id', medicoId);
      if (error) return showToast(`Error al guardar PIN: ${error.message}`, 'error');
    }
    showToast('PIN de acceso actualizado');
  };

  const copyMedicoLink = (m) => {
    const pin = m.pinAcceso || getDefaultPinFromMatricula(m.matricula);
    const url = `${window.location.origin}/?medico=${encodeURIComponent(pin)}`;
    navigator.clipboard?.writeText(url);
    showToast(`Link copiado para ${m.nombre} (PIN: ${pin})`);
  };

  const saveLogo = async (url) => {
    setLogoUrl(url);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('configuracion').upsert({ clave: 'logo_url', valor: url }, { onConflict: 'clave' });
      if (error) return showToast(`Error al guardar logo: ${error.message}`, 'error');
    }
    showToast('Logo guardado para todas las PCs');
  };

  const persistGattiPrestadores = async (nextList) => {
    setGattiPrestadores(nextList);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('configuracion')
        .upsert({ clave: 'gatti_prestadores', valor: JSON.stringify(nextList) }, { onConflict: 'clave' });
      if (error) return showToast(`Guardado local (Supabase: ${error.message})`, 'error');
    }
  };

  const addGattiPrestador = async (e) => {
    e.preventDefault();
    if (!newPrestador.nombre.trim()) return showToast('Ingresá el nombre del prestador / consultorio', 'error');
    const item = {
      id: 'prest_' + Date.now(),
      nombre: newPrestador.nombre.trim().toUpperCase(),
      direccion: newPrestador.direccion.trim(),
      telefono: newPrestador.telefono.trim(),
      logoUrl: newPrestador.logoUrl || '',
    };
    const next = [...gattiPrestadores, item];
    await persistGattiPrestadores(next);
    setSelectedPrestadorId(item.id);
    setNewPrestador({ nombre: '', direccion: '', telefono: '', logoUrl: '' });
    showToast(`Prestador "${item.nombre}" agregado`);
  };

  const deleteGattiPrestador = async (id) => {
    if (!window.confirm('¿Eliminar este prestador?')) return;
    const next = gattiPrestadores.filter((p) => p.id !== id);
    await persistGattiPrestadores(next);
    if (selectedPrestadorId === id) setSelectedPrestadorId('default');
    showToast('Prestador eliminado');
  };

  const saveFirmaMedico = async (medicoId, url) => {
    setMedicos((prev) => prev.map((x) => (x.id === medicoId ? { ...x, firmaUrl: url } : x)));
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('medicos').update({ firma_url: url }).eq('id', medicoId);
      if (error) return showToast(`Error al guardar firma: ${error.message}`, 'error');
    }
    showToast('Firma guardada en la nube');
  };

  const addMedico = async (e) => {
    e.preventDefault();
    if (!newDoc.nombre.trim()) return;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('medicos').insert({
        nombre_completo: newDoc.nombre.trim().toUpperCase(), especialidad: newDoc.especialidad, matricula: newDoc.matricula, firma_url: '',
      });
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setMedicos((prev) => [...prev, { id: 'm_' + Date.now(), nombre: newDoc.nombre.toUpperCase(), especialidad: newDoc.especialidad, matricula: newDoc.matricula, firmaUrl: '' }]);
    }
    setNewDoc({ nombre: '', especialidad: 'Traumatología y Ortopedia', matricula: '' });
    showToast('Profesional agregado');
  };

  // Vademécum -> RP y WhatsApp
  const addMedToRp = (med) => {
    const line = `• ${med.nombre}${med.presentacion ? ` (${med.presentacion})` : ''} — ${med.posologia}`;
    setRpForm((prev) => ({ ...prev, solicito: prev.solicito ? `${prev.solicito}\n${line}` : line }));
  };

  const onSaveCustomVad = async (medObj) => {
    const item = { ...medObj, id: 'v_' + Date.now() };
    setVademecum((prev) => [item, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('vademecum').upsert({
        nombre: item.nombre, marcas: item.marcas || '', presentacion: item.presentacion || '', posologia: item.posologia || '', categoria: item.categoria || 'Analgésico / AINE',
      }, { onConflict: 'nombre' });
    }
    showToast('Medicamento guardado en Vademécum');
  };

  const addCustomVademecum = async () => {
    if (!newMedVad.nombre.trim()) return;
    const item = { ...newMedVad, id: 'v_' + Date.now() };
    setVademecum((prev) => [item, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('vademecum').upsert({
        nombre: item.nombre, marcas: item.marcas, presentacion: item.presentacion, posologia: item.posologia, categoria: item.categoria,
      }, { onConflict: 'nombre' });
    }
    setNewMedVad({ nombre: '', marcas: '', presentacion: '', posologia: '', categoria: 'Analgésico / AINE' });
    showToast('Medicamento guardado en Vademécum');
  };

  const sendRpWhatsApp = () => {
    const ing = findIngreso(rpSiniestro);
    if (!ing?.telefono) return showToast('El paciente no tiene teléfono cargado en Ingresos', 'error');
    const med = findMedico(rpMedicoId);
    const phone = limpiarTelefonoWhatsApp(ing.telefono);
    const text = `Hola ${ing.apellidoNombre}, te enviamos tu receta / pedido médico de *Policlínica San Rafael A.M.E.G.*\n\n*ART:* ${ing.art}\n*Siniestro:* ${ing.nroSiniestro}\n*Fecha:* ${formatFechaAR(rpForm.fecha)}\n\n*RP / INDICACIÓN:*\n${rpForm.solicito}\n\n*Diagnóstico:* ${rpForm.diagnostico || '-'}\n*Profesional:* ${med?.nombre || ''} (${med?.matricula || ''})`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Filtros
  const formatHc8 = (val) => {
    const digits = String(val || '').replace(/\D/g, '').slice(0, 8);
    if (!digits) return '';
    return digits.padStart(8, '0');
  };

  const formatDni8 = (val) => {
    const digits = String(val || '').replace(/\D/g, '').slice(0, 8);
    if (!digits) return '';
    return digits.padStart(8, '0');
  };

  // Devuelve lista de campos faltantes en un ingreso (todos obligatorios para trazabilidad excepto observacion, telFijo, piso, dpto)
  const getIngresoMissingFields = (item) => {
    const missing = [];
    if (!String(item?.nroSiniestro || '').trim()) missing.push('N° Siniestro');
    if (cleanDniDigits(item?.dni).length !== 8) missing.push('DNI (8 dígitos)');
    if (!String(item?.hc || '').trim()) missing.push('HC');
    if (!String(item?.apellidoNombre || '').trim()) missing.push('Apellido y Nombre');
    if (!String(item?.sexo || '').trim()) missing.push('Sexo');
    if (!String(item?.art || '').trim()) missing.push('ART');
    if (!String(item?.telefono || '').trim()) missing.push('Teléfono');
    if (!String(item?.fechaSiniestro || '').trim()) missing.push('Fecha Siniestro');
    if (!String(item?.fechaAtencion || '').trim()) missing.push('Fecha Atención');
    if (!String(item?.fechaNac || '').trim()) missing.push('Fecha Nac.');
    if (!String(item?.profesional1ra || '').trim()) missing.push('Prof. 1ra Atención');
    if (!String(item?.derivacion || '').trim()) missing.push('Derivación');
    if (!String(item?.profesional || '').trim()) missing.push('Prof. Tratante');
    const isGobMza = normalizeCuitKey(item?.cuit) === '30689235545' || String(item?.empresa || '').toUpperCase().includes('GOBIERNO DE MENDOZA') || String(item?.empresa || '').toUpperCase().includes('MINISTERIO DE SEGURIDAD') || String(item?.empresa || '').toUpperCase().includes('MINSAL');
    if (!String(item?.empresa || '').trim() && !isGobMza) missing.push('Empresa');
    if (!String(item?.cuit || '').trim()) missing.push('CUIT');
    if (!String(item?.domicilio || '').trim()) missing.push('Calle');
    if (!String(item?.nro || '').trim()) missing.push('N° Domicilio');
    if (!String(item?.localidad || '').trim()) missing.push('Localidad');
    if (!String(item?.provincia || '').trim()) missing.push('Provincia');
    if (!String(item?.cp || '').trim()) missing.push('CP');
    return missing;
  };


  const handleMarkInternado = async (payload) => {
    const sin = String(payload.nroSiniestro || '').trim();
    const ing = findIngreso(sin);
    const existing = internaciones.find(
      (x) => String(x.nroSiniestro || '').trim().toLowerCase() === sin.toLowerCase()
    );
    const record = {
      id: existing?.id || `int_${Date.now()}`,
      ingresoId: ing?.id || null,
      nroSiniestro: sin,
      salaHabitacion: String(payload.salaHabitacion || '').trim().toUpperCase(),
      cama: String(payload.cama || '').trim().toUpperCase(),
      fechaInternacion: payload.fechaInternacion || new Date().toISOString().slice(0, 10),
      fechaAltaInternacion: null,
      diagnosticoIngreso: String(payload.diagnosticoIngreso || '').trim().toUpperCase(),
      estado: 'INTERNADO',
    };
    const next = existing
      ? internaciones.map((x) => (x.id === existing.id ? record : x))
      : [record, ...internaciones];
    setInternaciones(next);
    try { localStorage.setItem('artpro_internaciones_v434', JSON.stringify(next)); } catch {}
    if (isSupabaseConfigured && supabase) {
      const dbPayload = {
        ingreso_id: record.ingresoId,
        nro_siniestro: record.nroSiniestro,
        sala_habitacion: record.salaHabitacion,
        cama: record.cama,
        fecha_internacion: record.fechaInternacion,
        fecha_alta_internacion: null,
        diagnostico_ingreso: record.diagnosticoIngreso,
        estado: 'INTERNADO',
      };
      const { error } = existing
        ? await supabase.from('internaciones').update(dbPayload).eq('id', existing.id)
        : await supabase.from('internaciones').insert(dbPayload);
      if (error) showToast(`Guardado local (Internación DB: ${error.message})`, 'error');
    }
    showToast(`Paciente ${ing?.apellidoNombre || sin} marcado como INTERNADO`);
  };

  const handleAltaInternacion = async (nroSiniestro) => {
    const sin = String(nroSiniestro || '').trim().toLowerCase();
    const fechaAlta = new Date().toISOString().slice(0, 10);
    const next = internaciones.map((x) =>
      String(x.nroSiniestro || '').trim().toLowerCase() === sin
        ? { ...x, estado: 'ALTA_INTERNACION', fechaAltaInternacion: fechaAlta }
        : x
    );
    setInternaciones(next);
    try { localStorage.setItem('artpro_internaciones_v434', JSON.stringify(next)); } catch {}
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('internaciones')
        .update({ estado: 'ALTA_INTERNACION', fecha_alta_internacion: fechaAlta })
        .eq('nro_siniestro', nroSiniestro);
    }
    showToast('Alta de internación registrada');
  };

  const handleAddEvolucionInternacion = async (evo) => {
    const newRow = {
      id: `evo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...evo,
    };
    const next = [newRow, ...evolucionesInternacion];
    setEvolucionesInternacion(next);
    try { localStorage.setItem('artpro_evoluciones_internacion_v434', JSON.stringify(next)); } catch {}
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('evoluciones_internacion').insert({
        internacion_id: evo.internacionId || null,
        nro_siniestro: evo.nroSiniestro,
        fecha_evolucion: evo.fechaEvolucion,
        hora_evolucion: evo.horaEvolucion,
        disciplina: evo.disciplina,
        profesional_nombre: evo.profesionalNombre,
        matricula: evo.matricula || '',
        signos_vitales: evo.signosVitales || '',
        evolucion_texto: evo.evolucionTexto,
        indicaciones: evo.indicaciones || '',
        autor_email: evo.autorEmail || '',
      });
      if (error) showToast(`Evolución guardada local (DB: ${error.message})`, 'error');
    }
    showToast('Evolución médica guardada y lista para imprimir');
  };

  const handleDeleteEvolucionInternacion = async (id) => {
    const next = evolucionesInternacion.filter((x) => x.id !== id);
    setEvolucionesInternacion(next);
    try { localStorage.setItem('artpro_evoluciones_internacion_v434', JSON.stringify(next)); } catch {}
    if (isSupabaseConfigured && supabase) {
      await supabase.from('evoluciones_internacion').delete().eq('id', id);
    }
    showToast('Evolución eliminada');
  };

  const handleAddTrabajoDiario = async (entryPayload) => {
    const newRow = {
      id: entryPayload.id || `td_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...entryPayload,
    };
    setTrabajoDiarioEntries((prev) => {
      const next = [newRow, ...(Array.isArray(prev) ? prev : [])];
      try { localStorage.setItem('artpro_trabajo_diario_v428', JSON.stringify(next)); } catch {}
      return next;
    });
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('trabajo_diario').insert([{
        fecha: newRow.fecha,
        medico_nombre: newRow.medicoNombre,
        ingreso_id: newRow.ingresoId || null,
        nro_siniestro: newRow.nroSiniestro,
        paciente_nombre: newRow.pacienteNombre,
        proximo_control: newRow.proximoControl || '',
        estado: newRow.estado || 'PENDIENTE',
        evolucionado_por: newRow.evolucionadoPor || '',
        observaciones: newRow.observaciones || '',
        rehabilitacion_lugar: newRow.rehabilitacionLugar || '',
      }]);
      if (error) showToast(`Guardado local (Trabajo Diario DB: ${error.message})`, 'error');
    }
    showToast('Paciente agregado a Trabajo Diario');
  };

  const handleUpdateTrabajoDiario = async (id, patch) => {
    setTrabajoDiarioEntries((prev) => {
      const next = (Array.isArray(prev) ? prev : []).map((x) => (x.id === id ? { ...x, ...patch } : x));
      try { localStorage.setItem('artpro_trabajo_diario_v428', JSON.stringify(next)); } catch {}
      return next;
    });
    if (isSupabaseConfigured && supabase) {
      const dbPatch = {};
      if (patch.fecha !== undefined) dbPatch.fecha = patch.fecha;
      if (patch.medicoNombre !== undefined) dbPatch.medico_nombre = patch.medicoNombre;
      if (patch.proximoControl !== undefined) dbPatch.proximo_control = patch.proximoControl;
      if (patch.estado !== undefined) dbPatch.estado = patch.estado;
      if (patch.evolucionadoPor !== undefined) dbPatch.evolucionado_por = patch.evolucionadoPor;
      if (patch.observaciones !== undefined) dbPatch.observaciones = patch.observaciones;
      if (patch.rehabilitacionLugar !== undefined) dbPatch.rehabilitacion_lugar = patch.rehabilitacionLugar;
      const { error } = await supabase.from('trabajo_diario').update(dbPatch).eq('id', id);
      if (error) showToast(`Actualizado local (Trabajo Diario DB: ${error.message})`, 'error');
    }
  };

  const handleDeleteTrabajoDiario = async (id) => {
    setTrabajoDiarioEntries((prev) => {
      const next = (Array.isArray(prev) ? prev : []).filter((x) => x.id !== id);
      try { localStorage.setItem('artpro_trabajo_diario_v428', JSON.stringify(next)); } catch {}
      return next;
    });
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('trabajo_diario').delete().eq('id', id);
      if (error) showToast(`Eliminado local (Trabajo Diario DB: ${error.message})`, 'error');
    }
    showToast('Registro quitado de Trabajo Diario');
  };

  const handleGoToRpFromDiario = (nroSiniestro, medicoNombre) => {
    if (nroSiniestro) setRpSiniestro(nroSiniestro);
    if (medicoNombre) {
      const foundMed = medicos.find((m) => String(m.nombre || '').toUpperCase() === String(medicoNombre).toUpperCase());
      if (foundMed) setRpMedicoId(foundMed.id);
    }
    setActiveTab('rp');
  };

  const sanitizeSiniestroInput = (val) => {
    return String(val || '').replace(/\D/g, '').replace(/^0+/, '');
  };

  const filteredIngresos = useMemo(() => {
    const q = searchIng.toLowerCase();
    const list = ingresos.filter((i) => {
      return (
        !q ||
        i.nroSiniestro.toLowerCase().includes(q) ||
        String(i.hc || '').toLowerCase().includes(q) ||
        i.apellidoNombre.toLowerCase().includes(q) ||
        i.dni.toLowerCase().includes(q) ||
        i.art.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const aAlta = a.estado === 'ALTA' ? 1 : 0;
      const bAlta = b.estado === 'ALTA' ? 1 : 0;
      if (aAlta !== bAlta) return aAlta - bAlta;

      const dateA = a.fechaSiniestro || '9999-99-99';
      const dateB = b.fechaSiniestro || '9999-99-99';
      if (dateA !== dateB) return dateA.localeCompare(dateB);

      return String(a.nroSiniestro || '').localeCompare(String(b.nroSiniestro || ''), undefined, {
        numeric: true,
      });
    });
  }, [ingresos, searchIng]);

  const formatMonthLabel = (ym) => {
    if (!ym || ym === 'SIN_FECHA') return 'Sin fecha cargada';
    const [y, m] = ym.split('-');
    const names = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];
    return `${names[Number(m) - 1] || m} ${y}`;
  };

  const ingresosByMonth = useMemo(() => {
    const groups = new Map();
    filteredIngresos.forEach((item) => {
      const dateStr = item.fechaAtencion || item.fechaSiniestro || '';
      const key = /^\d{4}-\d{2}/.test(dateStr) ? dateStr.slice(0, 7) : 'SIN_FECHA';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    return Array.from(groups.entries()).sort((a, b) => {
      if (a[0] === currentMonthKey) return -1;
      if (b[0] === currentMonthKey) return 1;
      if (a[0] === 'SIN_FECHA') return 1;
      if (b[0] === 'SIN_FECHA') return -1;
      return b[0].localeCompare(a[0]);
    });
  }, [filteredIngresos, currentMonthKey]);

  const scopedCirugias = useMemo(() => {
    if (session?.role === 'medico' && session?.nombre) {
      const docName = session.nombre.trim().toUpperCase();
      return cirugias.filter((c) => (c.profesional || '').trim().toUpperCase() === docName);
    }
    if (session?.role === 'medico_secre') {
      return cirugias;
    }
    return cirugias;
  }, [cirugias, session, medicos]);

  const cxStatsScoped = useMemo(() => ({
    total: scopedCirugias.length,
    hechas: scopedCirugias.filter((c) => c.cxEstado === 'REALIZADA').length,
    porHacer: scopedCirugias.filter((c) => c.cxEstado !== 'REALIZADA').length,
    autorizadasPend: scopedCirugias.filter((c) => c.cxEstado !== 'REALIZADA' && c.estado === 'AUTORIZADA').length,
  }), [scopedCirugias]);

  const filteredCirugias = scopedCirugias.filter((c) => {
    if (cxFilterEstado === 'POR_HACER' && c.cxEstado === 'REALIZADA') return false;
    if (cxFilterEstado === 'HECHAS' && c.cxEstado !== 'REALIZADA') return false;
    const q = searchCx.toLowerCase();
    const ing = findIngreso(c.nroSiniestro);
    return !q || c.nroSiniestro.toLowerCase().includes(q) || c.tipoCirugia.toLowerCase().includes(q) || (ing?.apellidoNombre || '').toLowerCase().includes(q) || (ing?.art || '').toLowerCase().includes(q);
  });

  const cirugiasActivas = useMemo(
    () => filteredCirugias.filter((c) => c.cxEstado !== 'REALIZADA'),
    [filteredCirugias]
  );

  const cirugiasRealizadas = useMemo(
    () => filteredCirugias.filter((c) => c.cxEstado === 'REALIZADA'),
    [filteredCirugias]
  );

  const getCxRowClass = (cx) => {
    if (cx.cxEstado === 'REALIZADA') {
      return darkMode
        ? 'bg-emerald-900/55 hover:bg-emerald-900/70 border-l-4 border-l-emerald-400'
        : 'bg-emerald-200/80 hover:bg-emerald-300/70 border-l-4 border-l-emerald-700';
    }
    if (cx.estado === 'RECHAZADA') {
      return darkMode
        ? 'bg-red-950/65 hover:bg-red-950/80 border-l-4 border-l-red-500'
        : 'bg-red-200/80 hover:bg-red-300/75 border-l-4 border-l-red-600';
    }
    if (cx.estado === 'PENDIENTE') {
      return darkMode
        ? 'bg-orange-950/55 hover:bg-orange-950/75 border-l-4 border-l-orange-400'
        : 'bg-orange-200/75 hover:bg-orange-300/70 border-l-4 border-l-orange-600';
    }
    return darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-[#F1F4FA]/70';
  };

  const normalizeEspKey = (val) => {
    const base = String(val || '')
      .trim()
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
    if (base === 'MEDICA' || base === 'MEDICO') return 'MEDICO';
    if (base === 'TRAUMATOLOGIA' || base === 'TRAUMATOLOGIA Y ORTOPEDIA' || base === 'ORTOPEDIA Y TRAUMATOLOGIA') {
      return 'ORTOPEDIA Y TRAUMATOLOGIA';
    }
    return base;
  };

  const especialidadesUnificadasCatalog = useMemo(() => {
    const map = new Map();
    const CANONICAL_LABELS = {
      MEDICO: 'MÉDICO',
      'ORTOPEDIA Y TRAUMATOLOGIA': 'ORTOPEDIA Y TRAUMATOLOGÍA',
      CARDIOLOGIA: 'CARDIOLOGÍA',
      INFECTOLOGIA: 'INFECTOLOGÍA',
      NEUROCIRUGIA: 'NEUROCIRUGÍA',
      OFTALMOLOGIA: 'OFTALMOLOGÍA',
      HEMATOLOGIA: 'HEMATOLOGÍA',
      'CLINICA MEDICA': 'CLÍNICA MÉDICA',
      'CIRUGIA GENERAL': 'CIRUGÍA GENERAL',
      'CIRUGIA PLASTICA': 'CIRUGÍA PLÁSTICA',
    };
    const register = (raw) => {
      const clean = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
      const key = normalizeEspKey(clean);
      if (!clean || !key) return;
      const label = CANONICAL_LABELS[key] || clean;
      if (!map.has(key)) map.set(key, label);
    };
    (ESPECIALIDADES_LIST || []).forEach(register);
    (medicos || []).forEach((m) => register(m.especialidad));
    (savedDerivacionesMem || []).forEach(register);
    (especialistas || []).forEach((e) => register(e.especialidad));
    (ingresos || []).forEach((i) => register(i.derivacion));
    return Array.from(map.entries())
      .map(([key, label]) => ({ key, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [medicos, savedDerivacionesMem, especialistas, ingresos]);

  const espMonthsAvailable = useMemo(() => {
    const set = new Set();
    (especialistas || []).forEach((e) => {
      const m = String(e.fechaAtencion || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(m)) set.add(m);
    });
    const currentM = new Date().toISOString().slice(0, 7);
    set.add(currentM);
    return Array.from(set).sort().reverse();
  }, [especialistas]);

  const filteredEspecialistas = useMemo(() => {
    const targetEspKey = espFilter === 'TODAS' ? 'TODAS' : normalizeEspKey(espFilter);
    return (especialistas || []).filter((e) => {
      const matchEsp = targetEspKey === 'TODAS' || normalizeEspKey(e.especialidad) === targetEspKey;
      const matchMes = espMonthFilter === 'TODOS' || !espMonthFilter || String(e.fechaAtencion || '').slice(0, 7) === espMonthFilter;
      return matchEsp && matchMes;
    });
  }, [especialistas, espFilter, espMonthFilter]);

  const espResumenLiquidacion = useMemo(() => {
    const byDoc = new Map();
    filteredEspecialistas.forEach((e) => {
      const espLabel = normalizeEspKey(e.especialidad) || 'SIN ESPECIALIDAD';
      const docLabel = String(e.profesional || 'SIN PROFESIONAL').trim().toUpperCase();
      const key = `${espLabel}__${docLabel}`;
      if (!byDoc.has(key)) {
        byDoc.set(key, { key, especialidad: espLabel, profesional: docLabel, total: 0, evolucionadas: 0, pendientes: 0 });
      }
      const row = byDoc.get(key);
      row.total += 1;
      if (e.estado === 'EVOLUCION CARGADA' || e.estado === 'REALIZADO') row.evolucionadas += 1;
      else row.pendientes += 1;
    });
    return Array.from(byDoc.values()).sort((a, b) => b.total - a.total);
  }, [filteredEspecialistas]);

  const exportLiquidacionEspecialistasCSV = () => {
    const headers = ['Mes', 'Especialidad', 'Profesional', 'Siniestro', 'DNI', 'Paciente', 'ART', 'Fecha Atención', 'Estado', 'Observaciones'];
    const rows = filteredEspecialistas.map((e) => {
      const ing = findIngreso(e.nroSiniestro);
      return [
        `"${String(e.fechaAtencion || '').slice(0, 7)}"`,
        `"${normalizeEspKey(e.especialidad)}"`,
        `"${e.profesional || ''}"`,
        `"${e.nroSiniestro || ''}"`,
        `"${ing?.dni || ''}"`,
        `"${ing?.apellidoNombre || ''}"`,
        `"${ing?.art || ''}"`,
        `"${formatFechaAR(e.fechaAtencion)}"`,
        `"${e.estado || 'PENDIENTE'}"`,
        `"${String(e.observaciones || '').replace(/"/g, '""')}"`,
      ];
    });
    const csv = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Liquidacion_Especialistas_${espFilter === 'TODAS' ? 'TODAS' : normalizeEspKey(espFilter)}_${espMonthFilter || 'TODOS'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Liquidación exportada (${filteredEspecialistas.length} consultas)`);
  };

  const filteredOyt = useMemo(() => {
    const q = oytQuery.toLowerCase();
    return nomenclador
      .filter((n) => {
        const regOk = oytRegionFilter === 'TODAS' || n.region === oytRegionFilter;
        const qOk = !q || n.codigo.toLowerCase().includes(q) || (n.codigoFmt || '').toLowerCase().includes(q) || n.descripcion.toLowerCase().includes(q);
        return regOk && qOk;
      })
      .slice(0, 20);
  }, [nomenclador, oytQuery, oytRegionFilter]);

  const vadCategories = useMemo(() => ['TODAS', ...Array.from(new Set(vademecum.map((v) => v.categoria)))], [vademecum]);

  const filteredVad = useMemo(() => {
    const q = vadQuery.toLowerCase();
    return vademecum.filter((v) => {
      const catOk = vadCat === 'TODAS' || v.categoria === vadCat;
      const qOk = !q || v.nombre.toLowerCase().includes(q) || (v.marcas || '').toLowerCase().includes(q) || (v.categoria || '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [vademecum, vadQuery, vadCat]);

  // --- Clases Apple / iOS reutilizables ---
  const cardCls = darkMode
    ? 'card-modern bg-[#121826]/90 border border-white/[0.08] rounded-[22px]'
    : 'card-modern bg-white/95 border border-white ring-1 ring-black/[0.045] rounded-[22px]';
  const inputCls = darkMode
    ? 'bg-[#1A2234] border border-white/10 text-white placeholder-zinc-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3D5AFE]/50'
    : 'bg-[#F1F4FA] border border-black/[0.08] text-[#0E1424] placeholder-zinc-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3D5AFE]/40 focus:bg-white';
  const btnPrimary = 'btn-modern btn-primary-glow text-white font-semibold rounded-xl';
  const btnSecondary = darkMode
    ? 'btn-modern bg-[#1A2234] hover:bg-[#252F46] text-zinc-100 font-medium rounded-xl border border-white/[0.06]'
    : 'btn-modern bg-white hover:bg-[#F1F4FA] text-[#0E1424] font-medium rounded-xl border border-black/[0.07] shadow-sm';

  const isInternacionUser = session?.rawRol === 'internacion' || String(session?.email || '').toLowerCase() === 'internacion@artpro.local';
  const isSecre = session?.role === 'medico_secre';
  const isMedico = session?.role === 'medico' || isSecre;
  const isStatsOnly = session?.role === 'stats';
  const gattiDocId =
    session?.medicoId ||
    medicos.find((m) => String(m.matricula || '').includes('10165') || String(m.nombre || '').toUpperCase().includes('GATTI'))?.id ||
    null;
  const lockedMedicoId = isMedico ? gattiDocId : null;
  const activeMedicoObj = isMedico ? medicos.find((m) => m.id === gattiDocId) : null;
  const isGattiSession = Boolean(
    isMedico &&
      (String(activeMedicoObj?.matricula || '').includes('10165') ||
        String(activeMedicoObj?.nombre || '').toUpperCase().includes('GATTI') ||
        String(session?.nombre || '').toUpperCase().includes('GATTI') ||
        isSecre)
  );

  const isSoledadOrMauricio = useMemo(() => {
    const label = `${session?.nombre || ''} ${session?.email || ''} ${session?.role || ''}`.toLowerCase();
    return label.includes('soledad') || label.includes('mauricio');
  }, [session]);

  const incompleteIngresosAudit = useMemo(() => {
    return (Array.isArray(ingresos) ? ingresos : [])
      .filter((item) => item && item.estado !== 'ALTA')
      .map((item) => ({ item, missing: getIngresoMissingFields(item) }))
      .filter((x) => x.missing.length > 0);
  }, [ingresos]);

  const [dismissedPendingAuditForUser, setDismissedPendingAuditForUser] = useState('');

  useEffect(() => {
    if (!session || !isSoledadOrMauricio) return;
    if (incompleteIngresosAudit.length > 0 && dismissedPendingAuditForUser !== session?.email) {
      setShowAuditModal(true);
    }
  }, [session, isSoledadOrMauricio, incompleteIngresosAudit.length, dismissedPendingAuditForUser]);

  const isGerencia = session?.rawRol === 'gerencia' || String(session?.email || '').toLowerCase() === 'gerencia@artpro.local';
  const isQuirofano = session?.rawRol === 'quirofano' || String(session?.email || '').toLowerCase() === 'quirofano@artpro.local';
  const isReadOnlyCx = isMedico || isGerencia || isQuirofano;
  const visibleMenu = isInternacionUser
    ? MENU_ITEMS.filter((item) => item.id === 'internacion' || item.id === 'rp')
    : isQuirofano
    ? MENU_ITEMS.filter((item) => item.id === 'cirugias' || item.id === 'practicas_menores' || item.id === 'internacion')
    : isGerencia
    ? MENU_ITEMS.filter((item) => ['dashboard', 'especialistas', 'cirugias', 'practicas_menores', 'internacion'].includes(item.id))
    : isStatsOnly
    ? MENU_ITEMS.filter((item) => item.id === 'dashboard' || item.id === 'internacion')
    : isSecre
    ? [
        { id: 'pacientes_gatti', label: 'Ingresos (Obras Soc.)' },
        ...MENU_ITEMS.filter((item) => item.id === 'cirugias' || item.id === 'rp').map((item) =>
          item.id === 'cirugias' ? { ...item, label: 'Cirugías (ART / Cons.)' } : item
        ),
        { id: 'prestadores', label: 'Mis prestadores' },
      ]
    : isMedico
    ? [
        ...MENU_ITEMS.filter((item) => item.id === 'cirugias' || item.id === 'rp' || item.id === 'pq').map((item) =>
          item.id === 'cirugias' ? { ...item, label: 'Mis cirugías' } : item
        ),
        ...(isGattiSession ? [{ id: 'prestadores', label: 'Mis prestadores' }] : []),
        ...(isGattiSession && isPrivatePrestadorActive
          ? [{ id: 'pacientes_gatti', label: 'Mis pacientes (OS)' }]
          : []),
        { id: 'internacion', label: 'Internación' },
      ]
    : session?.rawRol === 'superadmin' ? MENU_ITEMS : MENU_ITEMS.filter((item) => item.id !== 'laboratorio_nbu');

  if (authChecking) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-[#0A0E18] text-white' : 'bg-[#F1F4FA] text-[#0E1424]'}`}>
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <RefreshCw className="w-4 h-4 animate-spin text-[#3D5AFE]" />
          <span>Verificando sesión segura...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <LoginScreen
        logoUrl={logoUrl}
        darkMode={darkMode}
        onAuthenticated={(perfil) => {
          const mapped = mapPerfilToSession(perfil);
          setSession(mapped);
          if (mapped.role === 'medico' && mapped.medicoId) {
            setRpMedicoId(mapped.medicoId);
            setPqMedicoId(mapped.medicoId);
            setActiveTab('rp');
          } else if (mapped.rawRol === 'internacion' || String(mapped.email || '').toLowerCase() === 'internacion@artpro.local') {
            setActiveTab('internacion');
          } else if (mapped.rawRol === 'quirofano' || String(mapped.email || '').toLowerCase() === 'quirofano@artpro.local') {
            setActiveTab('cirugias');
          } else {
            setActiveTab('dashboard');
          }
        }}
      />
    );
  }

  return (
    <div className={`app-backdrop min-h-screen flex transition-colors duration-300 ${darkMode ? 'dark bg-[#0A0E18] text-zinc-100' : 'bg-[#F1F4FA] text-[#0E1424]'}`}>
      {/* ==================== SIDEBAR ESTILO macOS / iOS ==================== */}
      <aside className="no-print glass w-64 shrink-0 flex flex-col m-3 mr-0 rounded-[26px] sticky top-3 self-start h-[calc(100vh-1.5rem)] overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#3D5AFE] to-[#9B7BFF] flex items-center justify-center font-bold text-white shadow-md shadow-[#3D5AFE]/20 text-sm">
                AR
              </div>
              <div>
                <div className={`font-semibold text-sm tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>ART PRO</div>
                <div className="text-[11px] text-zinc-500">Policlínica San Rafael</div>
              </div>
            </div>
            <button
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? 'Cambiar a modo claro Apple' : 'Cambiar a modo oscuro iOS'}
              className={`p-2 rounded-full transition ${darkMode ? 'bg-white/10 text-amber-300 hover:bg-white/15' : 'bg-black/[0.04] text-zinc-600 hover:bg-black/[0.08]'}`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className={`mt-4 flex items-center justify-between text-[11px] px-3 py-1.5 rounded-full border ${
            darkMode ? 'bg-black/40 border-white/10' : 'bg-[#F1F4FA] border-black/[0.06]'
          }`}>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-[#34C759]' : 'bg-[#FF9500]'}`} />
              <span className={darkMode ? 'text-zinc-300' : 'text-zinc-600'}>
                {isSupabaseConfigured ? 'Auth + RLS Activo' : 'Modo Local'}
              </span>
            </div>
            {isSupabaseConfigured && (
              <button onClick={fetchAllFromSupabase} title="Sincronizar ahora" className="text-zinc-400 hover:text-[#3D5AFE]">
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDb ? 'animate-spin text-[#3D5AFE]' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <nav className="flex-1 px-3 pb-4 overflow-y-auto">
          <div className="relative space-y-1">
            {visibleMenu.some((m) => m.id === activeTab) && (
              <span
                aria-hidden="true"
                className="nav-indicator h-11"
                style={{ transform: `translateY(${visibleMenu.findIndex((m) => m.id === activeTab) * 48}px)` }}
              />
            )}
            {visibleMenu.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`nav-item-modern w-full h-11 flex items-center gap-3 px-3 rounded-[14px] text-[13px] font-semibold ${
                    active
                      ? 'text-white'
                      : darkMode
                      ? 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                      : 'text-[#3A4258] hover:text-[#0E1424] hover:bg-black/[0.04]'
                  }`}
                >
                  <span className={`p-1 rounded-lg transition-colors duration-300 ${
                    active
                      ? 'bg-white/20 text-white'
                      : darkMode
                      ? 'bg-white/[0.06] text-zinc-400'
                      : 'bg-black/[0.045] text-zinc-500'
                  }`}>
                    <MinimalNavIcon id={item.id} active={active} />
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className={`p-3 border-t space-y-2 ${darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
          <div className="px-2">
            <div className="text-[11px] text-zinc-400 font-medium">
              {isMedico ? 'Portal Médico' : isStatsOnly ? 'Solo Estadísticas' : session?.rolLabel || 'Coordinación ART'}
            </div>
            <div className={`text-xs font-semibold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
              {session?.nombre}
            </div>
          </div>
          <button
            onClick={async () => {
              if (supabase) await supabase.auth.signOut();
              setSession(null);
            }}
            className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition ${
              darkMode ? 'bg-white/10 hover:bg-white/15 text-zinc-200' : 'bg-[#F1F4FA] hover:bg-black/10 text-[#0E1424]'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* ==================== CONTENIDO PRINCIPAL ==================== */}
      <main className="flex-1 min-w-0 overflow-y-auto p-6 md:p-8">
        {toast && (
          <div className={`toast-in no-print fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-xl border text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FF3B30]/95 border-red-400/30 text-white'
              : darkMode
              ? 'bg-[#121826]/95 border-white/15 text-white'
              : 'bg-white/95 border-black/10 text-[#0E1424]'
          }`}>
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-[#34C759]" />}
            {toast.msg}
          </div>
        )}

        <div key={activeTab} className="animate-tab-enter">
        {/* ==================== DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className={`text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  Coordinación ART
                </h1>
                <p className="text-sm text-zinc-500 mt-0.5">Policlínica Privada de San Rafael — A.M.E.G.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowExportModal(true)}
                  className={`${btnSecondary} flex items-center gap-2 px-4 py-2.5 text-sm font-semibold`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#34C759]" /> Exportar Excel
                </button>
                {!isStatsOnly && (
                  <button onClick={openNewIngreso} className={`${btnPrimary} flex items-center gap-2 px-4 py-2.5 text-sm`}>
                    <Plus className="w-4 h-4" /> Nuevo Ingreso
                  </button>
                )}
              </div>
            </div>

            {/* KPI Cards estilo Apple */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`${cardCls} card-interactive p-5`}>
                <div className="text-xs font-medium text-zinc-500">Ingresos Totales</div>
                <div className={`text-3xl font-bold tracking-tight mt-1 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}><CountUp value={kpis.totalIngresos} /></div>
                <div className="text-xs text-[#3D5AFE] font-medium mt-1">{kpis.activos} activos</div>
              </div>
              <div className={`${cardCls} card-interactive p-5`}>
                <div className="text-xs font-medium text-zinc-500">Cirugías Realizadas</div>
                <div className="text-3xl font-bold tracking-tight text-[#34C759] mt-1"><CountUp value={kpis.cxRealizadas} /></div>
                <div className="text-xs text-zinc-500 mt-1">{kpis.cxAutorizadas} autorizadas en curso</div>
              </div>
              <div className={`${cardCls} card-interactive p-5`}>
                <div className="text-xs font-medium text-zinc-500">Cirugías Pendientes</div>
                <div className="text-3xl font-bold tracking-tight text-[#FF9500] mt-1"><CountUp value={kpis.cxPendientes} /></div>
                <div className="text-xs text-zinc-500 mt-1">A la espera de ART</div>
              </div>
              <div className={`${cardCls} card-interactive p-5`}>
                <div className="text-xs font-medium text-zinc-500">Turnos Especialistas</div>
                <div className="text-3xl font-bold tracking-tight text-[#AF52DE] mt-1"><CountUp value={kpis.totalEspecialistas} /></div>
                <div className="text-xs text-zinc-500 mt-1">Cardio, Clínica, Infecto</div>
              </div>
            </div>

            {/* Alertas de Demora Operativa */}
            <OperationalDelayAlertsCard
              cirugias={cirugias}
              findIngreso={findIngreso}
              onGoToCirugias={
                isStatsOnly
                  ? null
                  : (sin) => {
                      setSearchCx(sin);
                      setActiveTab('cirugias');
                    }
              }
              darkMode={darkMode}
            />

            {/* Gráficas Visuales Interactivas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ArtDistributionChart ingresos={ingresos} artCatalog={artCatalog} darkMode={darkMode} />
              <SurgeriesByArtAndDoctorChart cirugias={cirugias} findIngreso={findIngreso} artCatalog={artCatalog} darkMode={darkMode} />
            </div>

            {/* Gráfica de Especialistas (Infectología, Oftalmología, Cardiología, etc.) */}
            {/* Gráfica de Prácticas Menores (Yesos, Punciones, Curaciones, etc.) */}
            <div className={`${cardCls} card-interactive p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                    Prácticas Menores (Sin Quirófano)
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Control de yesos, punciones, curaciones y prácticas ambulatorias · Total: <strong>{practicasMenores.length}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('practicas_menores')}
                  className={`${btnSecondary} px-3 py-1.5 text-xs font-semibold`}
                >
                  Ver pestaña
                </button>
              </div>
              {practicasMenores.length === 0 ? (
                <div className="text-xs text-zinc-400 py-6 text-center">
                  Aún no hay prácticas menores cargadas.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(
                    practicasMenores.reduce((acc, p) => {
                      const k = p.tipoPractica || 'OTRA';
                      acc[k] = (acc[k] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([tipo, cant]) => (
                    <div key={tipo} className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F1F4FA] border-black/[0.06]'}`}>
                      <div className="text-[11px] font-bold text-[#3D5AFE] uppercase">{tipo}</div>
                      <div className="text-2xl font-extrabold mt-0.5">{cant}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <SpecialistsVisualChart especialistas={especialistas} findIngreso={findIngreso} artCatalog={artCatalog} darkMode={darkMode} />
          </div>
        )}

        {/* ==================== TRABAJO DIARIO ==================== */}
        {activeTab === 'trabajo_diario' && (
          <TrabajoDiarioModule
            entries={trabajoDiarioEntries}
            ingresos={ingresos}
            medicos={medicos}
            artCatalog={artCatalog}
            selectedDate={trabajoDiarioDate}
            setSelectedDate={setTrabajoDiarioDate}
            onAddEntry={handleAddTrabajoDiario}
            onUpdateEntry={handleUpdateTrabajoDiario}
            onDeleteEntry={handleDeleteTrabajoDiario}
            onGoToRp={handleGoToRpFromDiario}
            findIngreso={findIngreso}
            session={session}
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
          />
        )}

        {activeTab === 'internacion' && (
          <InternacionModule
            ingresos={ingresos}
            medicos={medicos}
            internaciones={internaciones}
            evoluciones={evolucionesInternacion}
            logoUrl={logoUrl}
            selectedSiniestro={internacionSelectedSin}
            setSelectedSiniestro={setInternacionSelectedSin}
            onMarkInternado={handleMarkInternado}
            onAltaInternacion={handleAltaInternacion}
            onAddEvolucion={handleAddEvolucionInternacion}
            onDeleteEvolucion={handleDeleteEvolucionInternacion}
            session={session}
            readOnly={isStatsOnly || isQuirofano}
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
            showToast={showToast}
          />
        )}
        {/* ==================== INGRESOS ==================== */}
        {activeTab === 'ingresos' && (
          <div className="space-y-5 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Base de Ingresos</h1>
                <p className="text-xs text-zinc-500">DNI único con memoria automática de paciente, domicilio y empresa/CUIT.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPmiScannerModal(true)}
                  className={`${btnSecondary} flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold`}
                >
                  <Upload className="w-3.5 h-3.5 text-[#3D5AFE]" /> Cargar PMI (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const matchedArt = artCatalog.find(
                      (a) => normalizeArtKey(a.nombre) === normalizeArtKey(searchIng)
                    );
                    setExportFilter((prev) => ({
                      ...prev,
                      art: matchedArt ? matchedArt.nombre : 'TODAS',
                    }));
                    setShowExportModal(true);
                  }}
                  className={`${btnSecondary} flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#34C759]" /> Exportar Excel
                </button>
                {isSupabaseConfigured && (
                  <button
                    onClick={openAuditLog}
                    className={`${btnSecondary} flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold`}
                  >
                    <History className="w-3.5 h-3.5 text-[#AF52DE]" /> Auditoría
                  </button>
                )}
                <button
                  onClick={() => setShowAddArtModal(true)}
                  className={`${btnSecondary} flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold`}
                >
                  <Shield className="w-3.5 h-3.5 text-[#3D5AFE]" /> + Agregar ART / Seguro
                </button>
                <button onClick={openNewIngreso} className={`${btnPrimary} flex items-center gap-2 px-4 py-2 text-sm`}>
                  <Plus className="w-4 h-4" /> Cargar Ingreso
                </button>
              </div>
            </div>

            {/* Franja de ART y Seguros habilitados con logo y color (filtro rápido al tocar) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setSearchIng('')}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                  !searchIng
                    ? 'bg-[#3D5AFE] text-white border-[#3D5AFE]'
                    : darkMode
                    ? 'bg-[#121826] text-zinc-300 border-white/10'
                    : 'bg-white text-zinc-600 border-black/[0.06]'
                }`}
              >
                Todas ({ingresos.length})
              </button>
              {artCatalog.map((a) => {
                const count = ingresos.filter((x) => normalizeArtKey(x.art) === normalizeArtKey(a.nombre)).length;
                const active = normalizeArtKey(searchIng) === normalizeArtKey(a.nombre);
                return (
                  <button
                    key={a.id}
                    onClick={() => setSearchIng(active ? '' : a.nombre)}
                    style={{
                      borderColor: active ? a.color : undefined,
                      backgroundColor: active ? a.bg : undefined,
                    }}
                    className={`shrink-0 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                      active
                        ? a.darkBg
                          ? 'text-white'
                          : 'text-slate-900'
                        : darkMode
                        ? 'bg-[#121826] text-zinc-300 border-white/10 hover:border-white/25'
                        : 'bg-white text-[#0E1424] border-black/[0.06] hover:border-black/20'
                    }`}
                  >
                    {a.logoUrl ? (
                      <span
                        className="inline-flex items-center justify-center px-1 py-0.5 rounded"
                        style={{ backgroundColor: a.darkBg ? '#0F2933' : '#FFFFFF' }}
                      >
                        <img src={a.logoUrl} alt={a.nombre} className="h-4 w-auto object-contain" />
                      </span>
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.color }} />
                    )}
                    <span>{a.nombre}</span>
                    <span className="opacity-65">({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input value={searchIng} onChange={(e) => setSearchIng(e.target.value)} placeholder="Buscar por Siniestro, DNI, Apellido, Empresa o ART..." className={`${inputCls} w-full pl-10 pr-3 py-2 text-sm`} />
            </div>

            <div className={`${cardCls} overflow-x-auto`}>
              <table className="w-full text-xs text-left">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-500 border-black/[0.06]'}`}>
                  <tr>
                    <th className="p-3.5">N° Siniestro</th>
                    <th className="p-3.5">HC</th>
                    <th className="p-3.5">Apellido y Nombre</th>
                    <th className="p-3.5">DNI</th>
                    <th className="p-3.5">ART / Seguro</th>
                    <th className="p-3.5">Teléfono</th>
                    <th className="p-3.5">Profesional</th>
                    <th className="p-3.5">Empresa / CUIT</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
                  {ingresosByMonth.map(([monthKey, monthItems]) => {
                    const isCurrent = monthKey === currentMonthKey;
                    const isOpen = isCurrent ? expandedIngMonths[monthKey] !== false : Boolean(expandedIngMonths[monthKey]);
                    return (
                      <React.Fragment key={monthKey}>
                        <tr
                          onClick={() =>
                            setExpandedIngMonths((prev) => ({
                              ...prev,
                              [monthKey]: !isOpen,
                            }))
                          }
                          className={`cursor-pointer select-none font-bold text-xs transition ${
                            darkMode
                              ? 'bg-[#1A2234] hover:bg-[#232D45] text-white'
                              : 'bg-slate-200/80 hover:bg-slate-300/70 text-[#0E1424]'
                          }`}
                        >
                          <td colSpan={10} className="px-4 py-2.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {isOpen ? <ChevronUp className="w-4 h-4 text-[#3D5AFE]" /> : <ChevronDown className="w-4 h-4 text-[#3D5AFE]" />}
                                <span className="uppercase tracking-wide">
                                  {formatMonthLabel(monthKey)}
                                  {isCurrent && (
                                    <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#3D5AFE] text-white">
                                      Mes vigente
                                    </span>
                                  )}
                                </span>
                              </div>
                              <span className="text-[11px] font-semibold opacity-80">
                                {monthItems.length} {monthItems.length === 1 ? 'siniestro' : 'siniestros'} · {isOpen ? 'Ocultar' : 'Desplegar'}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {isOpen && monthItems.map((item) => {
                    const brand = getArtBrand(item.art, artCatalog);
                    const isAlta = item.estado === 'ALTA';
                    const missingFields = getIngresoMissingFields(item);
                    const isIncomplete = !isAlta && missingFields.length > 0;
                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isAlta
                            ? darkMode
                              ? 'bg-emerald-900/55 hover:bg-emerald-900/70 border-l-4 border-l-emerald-400'
                              : 'bg-emerald-700/20 hover:bg-emerald-700/30 border-l-4 border-l-emerald-800'
                            : isIncomplete
                            ? darkMode
                              ? 'bg-red-950/55 hover:bg-red-950/75 border-l-4 border-l-red-500'
                              : 'bg-red-100/85 hover:bg-red-200/80 border-l-4 border-l-red-600'
                            : darkMode
                            ? 'hover:bg-white/[0.03]'
                            : 'hover:bg-[#F1F4FA]/70'
                        }`}
                      >
                        <td className="p-3.5 font-mono font-semibold text-[#3D5AFE] whitespace-nowrap">{item.nroSiniestro}</td>
                        <td className="p-3.5">{item.hc}</td>
                        <td className={`p-3.5 font-semibold whitespace-nowrap ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                          <div className="flex items-center gap-1.5">
                            <span>{item.apellidoNombre}</span>
                            {isAlta && (
                              <span className="px-1.5 py-0.5 rounded-md bg-[#34C759] text-white text-[9px] font-black tracking-wider">
                                ALTA
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3.5 font-mono font-semibold">{formatDni8(item.dni) || item.dni}</td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span
                            style={{
                              backgroundColor: brand.bg,
                              borderColor: brand.color + '55',
                              color: brand.darkBg ? '#FFFFFF' : brand.color,
                            }}
                            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl text-[11px] font-bold border"
                          >
                            {brand.logoUrl ? (
                              <span
                                className="inline-flex items-center justify-center px-1 py-0.5 rounded"
                                style={{ backgroundColor: brand.darkBg ? '#0F2933' : '#FFFFFF' }}
                              >
                                <img src={brand.logoUrl} alt={item.art} className="h-4 w-auto object-contain" />
                              </span>
                            ) : (
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: brand.color }} />
                            )}
                            <span>{item.art}</span>
                          </span>
                        </td>
                        <td className="p-3.5 whitespace-nowrap">{item.telefono}</td>
                        <td className="p-3.5 whitespace-nowrap">{item.profesional}</td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium">{item.empresa || <span className="text-red-600 font-bold">SIN EMPRESA</span>}</span>
                            {item.dependencia && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[9px] font-bold uppercase">
                                {item.dependencia}
                              </span>
                            )}
                            {isIncomplete && (
                              <span
                                title={`Faltan datos para trazabilidad: ${missingFields.join(', ')}`}
                                className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase cursor-help"
                              >
                                Incompleto ({missingFields.length})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">
                              CUIT: {item.cuit || 'SIN CUIT'}
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditIngreso(item)}
                              title="Editar CUIT o datos de la empresa"
                              className="text-[10px] font-bold text-[#3D5AFE] hover:underline"
                            >
                              [Editar CUIT]
                            </button>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                              isAlta
                                ? 'bg-[#34C759] text-white shadow-sm'
                                : 'bg-[#3D5AFE]/15 text-[#3D5AFE]'
                            }`}
                          >
                            {item.estado}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          {!isAlta && (
                            <button
                              type="button"
                              onClick={() => darDeAltaPaciente(item)}
                              title="Dar de Alta Médica al paciente"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#34C759] hover:bg-[#2DB84D] text-white text-[11px] font-bold transition shadow-sm align-middle"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Alta
                            </button>
                          )}
                          <button type="button" onClick={() => { setInternacionSelectedSin(item.nroSiniestro); setActiveTab('internacion'); }} title="Abrir ficha de Internación y Evoluciones" className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#3D5AFE]/15 text-[#3D5AFE] text-[10px] font-bold hover:bg-[#3D5AFE] hover:text-white transition align-middle">Internación</button>
                          <button onClick={() => openEditIngreso(item)} title="Editar ingreso" className="text-[#3D5AFE] hover:opacity-75 p-1 align-middle"><Edit3 className="w-4 h-4 inline" /></button>
                          <button onClick={() => deleteIngreso(item.id)} title="Dar de baja" className="text-[#FF3B30] hover:opacity-75 p-1 align-middle"><Trash2 className="w-4 h-4 inline" /></button>
                        </td>
                      </tr>
                    );
                  })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== CIRUGÍAS & NOMENCLADOR OYT 6TA ==================== */}
        {activeTab === 'cirugias' && (
          <div className="space-y-5 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  {isMedico ? `Mis Cirugías — ${session?.nombre}` : 'Cirugías & Nomenclador OYT 6ta Ed.'}
                </h1>
                <p className="text-xs text-zinc-500">
                  {isMedico
                    ? 'Seguimiento de tus cirugías por hacer y realizadas. Tocá PQ para generar el protocolo quirúrgico.'
                    : `NUN 6ta Edición 2022 completo precargado (${nomenclador.length} códigos). Autorizá una cirugía para generar ECG directo.`}
                </p>
              </div>
              {!isReadOnlyCx && (
                <div className="flex flex-wrap items-center gap-2">
                  {isSupabaseConfigured && (
                    <button onClick={syncNomencladorToSupabase} className={`${btnSecondary} flex items-center gap-2 px-3 py-2 text-xs`}>
                      <CloudUpload className="w-4 h-4 text-[#3D5AFE]" /> Subir {nomenclador.length} cód. a Supabase
                    </button>
                  )}
                  <button onClick={() => setShowCxModal(true)} className={`${btnPrimary} flex items-center gap-2 px-4 py-2 text-sm`}>
                    <Plus className="w-4 h-4" /> Nueva Cirugía
                  </button>
                </div>
              )}
            </div>

            {/* Tarjetas resumen: Por Hacer / Realizadas / Total */}
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setCxFilterEstado('POR_HACER')}
                className={`${cardCls} p-4 text-left transition ${cxFilterEstado === 'POR_HACER' ? 'ring-2 ring-[#FF9500]' : ''}`}
              >
                <div className="text-[11px] font-medium text-zinc-500">Por hacer</div>
                <div className="text-2xl font-bold text-[#FF9500] mt-0.5">{cxStatsScoped.porHacer}</div>
                <div className="text-[11px] text-zinc-500">{cxStatsScoped.autorizadasPend} autorizadas</div>
              </button>
              <button
                onClick={() => setCxFilterEstado('HECHAS')}
                className={`${cardCls} p-4 text-left transition ${cxFilterEstado === 'HECHAS' ? 'ring-2 ring-[#34C759]' : ''}`}
              >
                <div className="text-[11px] font-medium text-zinc-500">Realizadas</div>
                <div className="text-2xl font-bold text-[#34C759] mt-0.5">{cxStatsScoped.hechas}</div>
                <div className="text-[11px] text-zinc-500">Completadas</div>
              </button>
              <button
                onClick={() => setCxFilterEstado('TODAS')}
                className={`${cardCls} p-4 text-left transition ${cxFilterEstado === 'TODAS' ? 'ring-2 ring-[#3D5AFE]' : ''}`}
              >
                <div className="text-[11px] font-medium text-zinc-500">Total</div>
                <div className={`text-2xl font-bold mt-0.5 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{cxStatsScoped.total}</div>
                <div className="text-[11px] text-zinc-500">Ver todas</div>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input value={searchCx} onChange={(e) => setSearchCx(e.target.value)} placeholder="Buscar por siniestro, paciente, práctica o ART..." className={`${inputCls} w-full pl-10 pr-3 py-2 text-sm`} />
              </div>
              <div className="flex gap-1.5">
                {[
                  ['TODAS', 'Todas'],
                  ['POR_HACER', 'Por hacer'],
                  ['HECHAS', 'Realizadas'],
                ].map(([val, lbl]) => (
                  <button
                    key={val}
                    onClick={() => setCxFilterEstado(val)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      cxFilterEstado === val ? 'bg-[#3D5AFE] text-white' : darkMode ? 'bg-[#121826] text-zinc-300 border border-white/10' : 'bg-white text-zinc-600 border border-black/[0.06]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className={`${cardCls} overflow-x-auto`}>
              <table className="w-full text-xs text-left">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-500 border-black/[0.06]'}`}>
                  <tr>
                    <th className="p-3.5">Siniestro</th>
                    <th className="p-3.5">Paciente / ART</th>
                    <th className="p-3.5">Práctica (NUN 6ta)</th>
                    <th className="p-3.5">Cód / Comp</th>
                    <th className="p-3.5">Profesional</th>
                    <th className="p-3.5">Ortopedia</th>
                    <th className="p-3.5">Autorización</th>
                    <th className="p-3.5">Fecha CX</th>
                    <th className="p-3.5">Estado CX</th>
                    <th className="p-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
                  {[...cirugiasActivas, ...(cirugiasRealizadas.length > 0 ? [{ __groupHeader: true, id: '__realizadas_hdr__' }] : []), ...(showRealizadasGroup ? cirugiasRealizadas : [])].map((cx) => {
                    if (cx.__groupHeader) {
                      return (
                        <tr
                          key="__realizadas_hdr__"
                          onClick={() => setShowRealizadasGroup((v) => !v)}
                          className={`cursor-pointer select-none font-bold text-xs transition ${
                            darkMode
                              ? 'bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-200 border-t-2 border-emerald-500/40'
                              : 'bg-emerald-700 hover:bg-emerald-800 text-white border-t-2 border-emerald-800'
                          }`}
                        >
                          <td colSpan={10} className="px-4 py-2.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {showRealizadasGroup ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                <span className="uppercase tracking-wide">Cirugías Realizadas (Agrupadas)</span>
                              </div>
                              <span className="text-[11px] font-semibold">
                                {cirugiasRealizadas.length} {cirugiasRealizadas.length === 1 ? 'cirugía' : 'cirugías'} · {showRealizadasGroup ? 'Ocultar' : 'Mostrar'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                    const ing = findIngreso(cx.nroSiniestro);
                    const isExp = expandedCxId === cx.id;
                    const lines = String(cx.tipoCirugia || '').split('\n').filter(Boolean);
                    const previewText = lines[0] || cx.tipoCirugia;
                    return (
                      <React.Fragment key={cx.id}>
                      <tr className={`transition-colors ${getCxRowClass(cx)}`}>
                        <td className="p-3.5 font-mono font-semibold text-[#3D5AFE] whitespace-nowrap">{cx.nroSiniestro}</td>
                        <td className="p-3.5 whitespace-nowrap">
                          <div className={`font-semibold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{ing?.apellidoNombre || 'No encontrado'}</div>
                          <div className="text-[11px] text-zinc-500">{ing?.art || '—'} · DNI {ing?.dni || '—'}</div>
                        </td>
                        <td className="p-3.5 max-w-[260px]">
                          <button
                            type="button"
                            onClick={() => setExpandedCxId(isExp ? null : cx.id)}
                            className="w-full text-left group flex items-center justify-between gap-2"
                            title="Tocá para ver toda la especificación"
                          >
                            <div className="min-w-0">
                              <div className={`truncate font-medium ${darkMode ? 'text-zinc-200' : 'text-[#0E1424]'}`}>
                                {previewText}
                              </div>
                              <div className="text-[10px] text-[#3D5AFE] font-semibold mt-0.5 flex items-center gap-1">
                                {lines.length > 1 ? `${lines.length} prácticas · ` : ''}
                                {isExp ? 'Ocultar detalle' : 'Ver especificación'}
                              </div>
                            </div>
                            <span className={`shrink-0 p-1 rounded-lg transition ${darkMode ? 'bg-white/5 group-hover:bg-white/10' : 'bg-black/[0.04] group-hover:bg-black/[0.08]'}`}>
                              {isExp ? <ChevronUp className="w-3.5 h-3.5 text-[#3D5AFE]" /> : <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />}
                            </span>
                          </button>
                        </td>
                        <td className="p-3.5">
                          <div className="flex flex-wrap gap-1 mb-0.5">
                            {String(cx.codigo || '—').split('+').map((c, idx) => (
                              <span key={idx} className="font-mono font-semibold text-[11px] px-1.5 py-0.5 rounded bg-[#3D5AFE]/10 text-[#3D5AFE]">
                                {c.trim()}
                              </span>
                            ))}
                          </div>
                          <div className="text-[10px] text-zinc-500">{cx.complejidad}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-medium">{cx.profesional}</div>
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span className={`font-bold text-xs px-2 py-1 rounded-lg ${
                            cx.ortopedia
                              ? 'bg-[#3D5AFE]/15 text-[#3D5AFE]'
                              : 'bg-zinc-500/10 text-zinc-500'
                          }`}>
                            {cx.ortopedia || 'Sin asignar'}
                          </span>
                        </td>
                        <td className="p-3.5">
                          {isReadOnlyCx ? (
                            <span className={`px-2.5 py-1 rounded-full font-semibold text-[11px] ${
                              cx.estado === 'AUTORIZADA' ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                                : cx.estado === 'RECHAZADA' ? 'bg-[#FF3B30]/15 text-[#FF3B30]'
                                : 'bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]'
                            }`}>{cx.estado}</span>
                          ) : (
                            <select
                              value={cx.estado}
                              onChange={(e) => updateCxEstado(cx.id, e.target.value)}
                              className={`px-2.5 py-1 rounded-full font-semibold text-[11px] outline-none ${
                                cx.estado === 'AUTORIZADA' ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                                  : cx.estado === 'RECHAZADA' ? 'bg-[#FF3B30]/15 text-[#FF3B30]'
                                  : 'bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]'
                              }`}
                            >
                              <option value="PENDIENTE">PENDIENTE</option>
                              <option value="AUTORIZADA">AUTORIZADA</option>
                              <option value="RECHAZADA">RECHAZADA</option>
                            </select>
                          )}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">{formatFechaAR(cx.fechaCx)} {cx.hora}</td>
                        <td className="p-3.5">
                          {isReadOnlyCx ? (
                            <span className={`px-2.5 py-1 rounded-full font-semibold text-[11px] ${
                              cx.cxEstado === 'REALIZADA' ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]' : 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-300'
                            }`}>{cx.cxEstado}</span>
                          ) : (
                            <select value={cx.cxEstado} onChange={(e) => updateCxRealizada(cx.id, e.target.value)} className={`${inputCls} px-2 py-1 text-[11px]`}>
                              <option value="NO REALIZADA">NO REALIZADA</option>
                              <option value="REALIZADA">REALIZADA</option>
                            </select>
                          )}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                          {!isReadOnlyCx && cx.estado === 'AUTORIZADA' && (
                            <button onClick={() => triggerEcgFromSurgery(cx)} className="inline-flex items-center gap-1 bg-[#34C759] hover:bg-[#2DB84D] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-semibold">
                              <Activity className="w-3.5 h-3.5" /> ECG
                            </button>
                          )}
                          {cx.estado === 'AUTORIZADA' && (
                            <button
                              type="button"
                              onClick={() => setSobreCirugia(cx)}
                              title="Imprimir Sobre de Trazabilidad y Preparación Quirúrgica (A4 rotado 180°)"
                              className="inline-flex items-center gap-1 bg-sky-700 hover:bg-sky-800 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-semibold"
                            >
                              <Printer className="w-3.5 h-3.5" /> Sobre
                            </button>
                          )}
                          <button
                            onClick={() => { setActiveTab('pq'); handleSelectPqSiniestro(cx.nroSiniestro); }}
                            className="inline-flex items-center gap-1 btn-modern btn-primary-glow text-white px-2.5 py-1.5 rounded-lg text-[11px] font-semibold"
                          >
                            <ClipboardList className="w-3.5 h-3.5" /> PQ
                          </button>
                          {!isReadOnlyCx && (
                            <button
                              onClick={() => deleteCirugia(cx.id)}
                              title="Eliminar cirugía"
                              className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10 transition align-middle"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                      {isExp && (
                        <tr className={darkMode ? 'bg-white/[0.02]' : 'bg-[#F1F4FA]/60'}>
                          <td colSpan={10} className="px-5 py-3.5 animate-expand">
                            <div className={`rounded-xl p-3.5 border space-y-2 ${darkMode ? 'bg-[#121826] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'}`}>
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3D5AFE]">
                                  Especificación completa de la cirugía
                                </span>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                                  <span>
                                    Arco en C: <strong className={darkMode ? 'text-white' : 'text-[#0E1424]'}>{cx.arcoC}</strong> · Ortopedia (Material): <strong className="text-[#3D5AFE]">{cx.ortopedia || 'Sin asignar'}</strong> · Solicitada: {formatFechaAR(cx.solicitada) || '—'}
                                  </span>
                                  {cx.estado === 'AUTORIZADA' && (
                                    <button
                                      type="button"
                                      onClick={() => setSobreCirugia(cx)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-700 text-white font-bold text-[10px]"
                                    >
                                      <Printer className="w-3 h-3" /> Imprimir Sobre
                                    </button>
                                  )}
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                {lines.map((ln, idx) => (
                                  <div key={idx} className={`text-xs leading-relaxed p-2 rounded-lg ${darkMode ? 'bg-white/[0.04] text-zinc-200' : 'bg-[#F1F4FA] text-[#0E1424]'}`}>
                                    {ln}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== INFORME ECG ==================== */}
        {activeTab === 'practicas_menores' && (
          <div className="space-y-5 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  Prácticas Menores (Sin Quirófano)
                </h1>
                <p className="text-xs text-zinc-500">
                  Control de yesos, punciones, curaciones y prácticas ambulatorias · Datos vinculados al Dashboard.
                </p>
              </div>
              {!isReadOnlyCx && (
                <button
                  type="button"
                  onClick={() => {
                    setPmForm({
                      nroSiniestro: ingresos[0]?.nroSiniestro || '',
                      tipoPractica: 'YESO',
                      descripcion: '',
                      profesional: medicos[0]?.nombre || 'DR. GATTI ANDRÉS',
                      fecha: new Date().toISOString().slice(0, 10),
                      estado: 'REALIZADA',
                      observaciones: '',
                    });
                    setShowPmModal(true);
                  }}
                  className={`${btnPrimary} flex items-center gap-2 px-4 py-2 text-sm`}
                >
                  <Plus className="w-4 h-4" /> Nueva Práctica Menor
                </button>
              )}
            </div>

            <div className={`${cardCls} overflow-x-auto`}>
              <table className="w-full text-xs text-left">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-500 border-black/[0.06]'}`}>
                  <tr>
                    <th className="p-3.5">Siniestro</th>
                    <th className="p-3.5">Paciente / ART</th>
                    <th className="p-3.5">Tipo</th>
                    <th className="p-3.5">Descripción</th>
                    <th className="p-3.5">Profesional</th>
                    <th className="p-3.5">Fecha</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
                  {practicasMenores.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-zinc-500">
                        No hay prácticas menores cargadas todavía.
                      </td>
                    </tr>
                  ) : (
                    practicasMenores.map((pm) => {
                      const ing = findIngreso(pm.nroSiniestro);
                      return (
                        <tr key={pm.id}>
                          <td className="p-3.5 font-mono font-semibold text-[#3D5AFE]">{pm.nroSiniestro}</td>
                          <td className="p-3.5">
                            <div className="font-semibold">{ing?.apellidoNombre || '—'}</div>
                            <div className="text-[10px] text-zinc-500">{ing?.art || '—'}</div>
                          </td>
                          <td className="p-3.5 font-bold text-[#AF52DE]">{pm.tipoPractica}</td>
                          <td className="p-3.5">{pm.descripcion}</td>
                          <td className="p-3.5">{pm.profesional}</td>
                          <td className="p-3.5">{formatFechaAR(pm.fecha)}</td>
                          <td className="p-3.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#34C759]/15 text-[#248A3D]">
                              {pm.estado}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            {!isReadOnlyCx && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = practicasMenores.filter((x) => x.id !== pm.id);
                                  setPracticasMenores(next);
                                  try { localStorage.setItem('artpro_practicas_menores_v437', JSON.stringify(next)); } catch {}
                                  showToast('Práctica menor eliminada');
                                }}
                                className="p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10"
                              >
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {showPmModal && (
              <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!pmForm.nroSiniestro || !pmForm.descripcion.trim()) return;
                    const row = { id: `pm_${Date.now()}`, ...pmForm, descripcion: pmForm.descripcion.trim().toUpperCase() };
                    const next = [row, ...practicasMenores];
                    setPracticasMenores(next);
                    try { localStorage.setItem('artpro_practicas_menores_v437', JSON.stringify(next)); } catch {}
                    setShowPmModal(false);
                    showToast('Práctica menor registrada');
                  }}
                  className={`${cardCls} max-w-lg w-full p-6 space-y-3 shadow-2xl`}
                >
                  <h2 className="text-base font-bold">Nueva Práctica Menor (Sin Quirófano)</h2>
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <label className="text-zinc-500 font-semibold">Paciente *</label>
                      <select
                        required
                        value={pmForm.nroSiniestro}
                        onChange={(e) => setPmForm({ ...pmForm, nroSiniestro: e.target.value })}
                        className={`${inputCls} w-full mt-1 px-3 py-2 text-xs font-semibold`}
                      >
                        <option value="">Seleccionar...</option>
                        {ingresos.map((i) => (
                          <option key={i.id} value={i.nroSiniestro}>
                            {i.nroSiniestro} — {i.apellidoNombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-zinc-500 font-semibold">Tipo de práctica</label>
                        <select
                          value={pmForm.tipoPractica}
                          onChange={(e) => setPmForm({ ...pmForm, tipoPractica: e.target.value })}
                          className={`${inputCls} w-full mt-1 px-3 py-2 text-xs font-semibold`}
                        >
                          <option value="YESO">YESO</option>
                          <option value="PUNCION">PUNCIÓN</option>
                          <option value="CURACION">CURACIÓN</option>
                          <option value="INFILTRACION">INFILTRACIÓN</option>
                          <option value="INMOVILIZADOR">INMOVILIZADOR / FÉRULA</option>
                          <option value="OTRA">OTRA</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-zinc-500 font-semibold">Fecha</label>
                        <input
                          type="date"
                          value={pmForm.fecha}
                          onChange={(e) => setPmForm({ ...pmForm, fecha: e.target.value })}
                          className={`${inputCls} w-full mt-1 px-3 py-2 text-xs`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-zinc-500 font-semibold">Profesional</label>
                      <select
                        value={pmForm.profesional}
                        onChange={(e) => setPmForm({ ...pmForm, profesional: e.target.value })}
                        className={`${inputCls} w-full mt-1 px-3 py-2 text-xs font-semibold`}
                      >
                        {medicos.map((m) => (
                          <option key={m.id} value={m.nombre}>{m.nombre}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-zinc-500 font-semibold">Descripción *</label>
                      <input
                        required
                        value={pmForm.descripcion}
                        onChange={(e) => setPmForm({ ...pmForm, descripcion: e.target.value })}
                        placeholder="Ej: Yeso braquiopalmar derecho / Punción evacuadora rodilla..."
                        className={`${inputCls} w-full mt-1 px-3 py-2 text-xs`}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                    <button type="button" onClick={() => setShowPmModal(false)} className={`${btnSecondary} px-4 py-2 text-xs`}>
                      Cancelar
                    </button>
                    <button type="submit" className={`${btnPrimary} px-4 py-2 text-xs`}>
                      Guardar
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {activeTab === 'ecg' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
            <div className={`no-print xl:col-span-5 ${cardCls} p-5 space-y-4`}>
              <h2 className={`text-lg font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                <Activity className="w-5 h-5 text-[#34C759]" /> Informe de Electrocardiograma
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-500">N° de Siniestro</label>
                  <select value={ecgSiniestro} onChange={(e) => setEcgSiniestro(e.target.value)} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}>
                    <option value="">Seleccionar...</option>
                    {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Cardiólogo Firmante</label>
                  <select value={ecgMedicoId} onChange={(e) => setEcgMedicoId(e.target.value)} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}>
                    {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-500">Fecha Informe</label>
                  <input type="date" value={ecgForm.fecha} onChange={(e) => setEcgForm({ ...ecgForm, fecha: e.target.value })} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Médico Tratante</label>
                  <input value={ecgForm.medicoTratante} onChange={(e) => setEcgForm({ ...ecgForm, medicoTratante: e.target.value })} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`} />
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Práctica a Realizar / Cirugía Indicada</label>
                <textarea rows={2} value={ecgForm.practicaIndicada} onChange={(e) => setEcgForm({ ...ecgForm, practicaIndicada: e.target.value })} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`} />
              </div>
              <div className={`p-3.5 rounded-2xl border space-y-3 ${darkMode ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.025] border-black/[0.06]'}`}>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block mb-2">
                    Aspectos Técnicos Satisfactorios
                  </span>
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(ecgForm.tecnicosSatisfactorios)}
                        onChange={(e) =>
                          setEcgForm((prev) => ({ ...prev, tecnicosSatisfactorios: e.target.checked }))
                        }
                        className="w-4 h-4 rounded accent-[#007AFF] cursor-pointer"
                      />
                      <span>Satisfactorios (SI)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!Boolean(ecgForm.tecnicosSatisfactorios)}
                        onChange={(e) =>
                          setEcgForm((prev) => ({ ...prev, tecnicosSatisfactorios: !e.target.checked }))
                        }
                        className="w-4 h-4 rounded accent-[#FF3B30] cursor-pointer"
                      />
                      <span>No satisfactorios (NO)</span>
                    </label>
                  </div>
                </div>

                <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                    Ritmo
                  </span>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(ecgForm.ritmoSinusal)}
                        onChange={(e) =>
                          setEcgForm((prev) => ({
                            ...prev,
                            ritmoSinusal: e.target.checked,
                            ritmoOtro: e.target.checked ? '' : prev.ritmoOtro,
                          }))
                        }
                        className="w-4 h-4 rounded accent-[#007AFF] cursor-pointer"
                      />
                      <span>Ritmo Sinusal</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!Boolean(ecgForm.ritmoSinusal) || Boolean(ecgForm.ritmoOtro)}
                        onChange={(e) =>
                          setEcgForm((prev) => ({
                            ...prev,
                            ritmoSinusal: e.target.checked ? false : true,
                          }))
                        }
                        className="w-4 h-4 rounded accent-[#5856D6] cursor-pointer"
                      />
                      <span>Otro ritmo</span>
                    </label>
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-500">Especificar otro ritmo (si aplica)</label>
                    <input
                      value={ecgForm.ritmoOtro}
                      onChange={(e) =>
                        setEcgForm((prev) => ({
                          ...prev,
                          ritmoOtro: e.target.value,
                          ritmoSinusal: e.target.value.trim() ? false : prev.ritmoSinusal,
                        }))
                      }
                      placeholder="Ej: Fibrilación auricular, Extrasístoles..."
                      className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-xs`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[['Frecuencia (/min)', 'frecuencia'], ['PR (/s)', 'pr'], ['QRS (/s)', 'qrs'], ['QT (/s)', 'qt'], ['Onda P', 'ondaP'], ['Eje QRS', 'ejeQrs']].map(([lbl, key]) => (
                  <div key={key}>
                    <label className="text-[11px] text-zinc-500">{lbl}</label>
                    <input value={ecgForm[key]} onChange={(e) => setEcgForm({ ...ecgForm, [key]: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs text-zinc-500">Observaciones</label>
                <textarea rows={2} value={ecgForm.observaciones} onChange={(e) => setEcgForm({ ...ecgForm, observaciones: e.target.value })} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Conclusión</label>
                <textarea rows={2} value={ecgForm.conclusion} onChange={(e) => setEcgForm({ ...ecgForm, conclusion: e.target.value })} className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`} />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={emitirEcgYRegistrarCardio} className="flex-1 flex items-center justify-center gap-2 bg-[#34C759] hover:bg-[#2DB84D] text-white py-2.5 rounded-xl text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Guardar y Cargar Cardio
                </button>
                <button onClick={() => window.print()} className={`${btnPrimary} flex items-center gap-2 px-4 py-2.5 text-sm`}>
                  <Printer className="w-4 h-4" /> PDF
                </button>
              </div>
            </div>
            <div className="xl:col-span-7">
              <DocumentECG ingreso={findIngreso(ecgSiniestro)} medico={findMedico(ecgMedicoId)} form={ecgForm} logoUrl={logoUrl} />
            </div>
          </div>
        )}

        {/* ==================== ESPECIALISTAS ==================== */}
        {activeTab === 'especialistas' && (
          <div className="space-y-5 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Control con Especialistas</h1>
                <p className="text-xs text-zinc-500">
                  Verificación de evoluciones: <strong>Conexia</strong> (Provincia, Prevención, La Segunda ART) · <strong>Correo Thunderbird</strong> (Asociart, Andina y Seguros).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={exportEspecialistasPendientesAgente}
                  title="Descarga la cola JSON de pendientes para el agente local de Conexia + Thunderbird"
                  className={`${btnSecondary} flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold`}
                >
                  <Bot className="w-3.5 h-3.5 text-[#3D5AFE]" /> Cola Agente IA (JSON)
                </button>
                <button onClick={openNewEspecialista} className={`${btnPrimary} flex items-center gap-2 px-4 py-2 text-sm`}>
                  <Plus className="w-4 h-4" /> Cargar Control
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  key="TODAS"
                  onClick={() => setEspFilter('TODAS')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    espFilter === 'TODAS' ? 'bg-[#3D5AFE] text-white' : darkMode ? 'bg-[#121826] text-zinc-300 border border-white/10' : 'bg-white text-zinc-600 border border-black/[0.06]'
                  }`}
                >
                  TODAS ({especialistas.length})
                </button>
                {especialidadesUnificadasCatalog.map((espObj) => {
                  const count = especialistas.filter(
                    (e) =>
                      normalizeEspKey(e.especialidad) === espObj.key &&
                      (espMonthFilter === 'TODOS' || !espMonthFilter || String(e.fechaAtencion || '').slice(0, 7) === espMonthFilter)
                  ).length;
                  const active = normalizeEspKey(espFilter) === espObj.key;
                  return (
                    <button
                      key={espObj.key}
                      onClick={() => setEspFilter(espObj.key)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                        active ? 'bg-[#3D5AFE] text-white' : darkMode ? 'bg-[#121826] text-zinc-300 border border-white/10' : 'bg-white text-zinc-600 border border-black/[0.06]'
                      }`}
                    >
                      {espObj.label} {count > 0 ? `(${count})` : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={espMonthFilter}
                  onChange={(e) => setEspMonthFilter(e.target.value)}
                  className={`${inputCls} px-3 py-1.5 text-xs font-semibold`}
                >
                  <option value="TODOS">Todos los meses</option>
                  {espMonthsAvailable.map((m) => (
                    <option key={m} value={m}>Mes: {m}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={exportLiquidacionEspecialistasCSV}
                  disabled={filteredEspecialistas.length === 0}
                  className={`${btnSecondary} inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold disabled:opacity-40`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#34C759]" /> Exportar Liquidación (CSV)
                </button>
              </div>
            </div>

            {espResumenLiquidacion.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {espResumenLiquidacion.map((r) => (
                  <div key={r.key} className={`${cardCls} p-3.5 flex flex-col justify-between gap-1`}>
                    <div className="text-[10px] font-bold uppercase text-[#AF52DE] truncate">{r.especialidad}</div>
                    <div className={`text-xs font-bold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{r.profesional}</div>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="font-semibold">Total: <strong>{r.total}</strong></span>
                      <span className="text-[#34C759] font-semibold">OK: {r.evolucionadas}</span>
                      <span className="text-[#FF9500] font-semibold">Pend: {r.pendientes}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className={`${cardCls} overflow-x-auto`}>
              <table className="w-full text-xs text-left">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-500 border-black/[0.06]'}`}>
                  <tr>
                    <th className="p-3.5">Especialidad</th>
                    <th className="p-3.5">Siniestro</th>
                    <th className="p-3.5">Apellido y Nombre</th>
                    <th className="p-3.5">ART / Canal Control</th>
                    <th className="p-3.5">Fecha</th>
                    <th className="p-3.5">DNI (Copiar)</th>
                    <th className="p-3.5">Profesional</th>
                    <th className="p-3.5">Estado Evolución</th>
                    <th className="p-3.5">Observaciones</th>
                    <th className="p-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
                  {filteredEspecialistas.map((e) => {
                    const ing = findIngreso(e.nroSiniestro);
                    const canal = getCanalVerificacionArt(ing?.art);
                    const isCargada = e.estado === 'EVOLUCION CARGADA' || e.estado === 'REALIZADO';
                    return (
                      <tr key={e.id} className={isCargada ? (darkMode ? 'bg-emerald-950/20' : 'bg-emerald-50/60') : ''}>
                        <td className="p-3.5 font-semibold text-[#AF52DE]">{e.especialidad}</td>
                        <td className="p-3.5 font-mono font-semibold text-[#3D5AFE]">{e.nroSiniestro}</td>
                        <td className={`p-3.5 font-semibold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{ing?.apellidoNombre || '—'}</td>
                        <td className="p-3.5 space-y-1">
                          <div className="font-semibold">{ing?.art || '—'}</div>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${canal.badgeCls}`}>
                            {canal.tipo === 'CONEXIA' ? <Globe className="w-3 h-3" /> : <Mail className="w-3 h-3" />}
                            {canal.tipo === 'CONEXIA' ? 'Conexia' : 'Thunderbird'}
                          </span>
                        </td>
                        <td className="p-3.5">{formatFechaAR(e.fechaAtencion)}</td>
                        <td className="p-3.5 whitespace-nowrap">
                          {ing?.dni ? (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(ing.dni);
                                showToast(`DNI ${ing.dni} copiado para buscar en ${canal.portal}`);
                                if (canal.url) window.open(canal.url, '_blank');
                              }}
                              title={`Copiar DNI ${ing.dni} y abrir ${canal.portal}`}
                              className="inline-flex items-center gap-1 font-mono font-bold px-2 py-1 rounded-lg bg-[#3D5AFE]/10 text-[#3D5AFE] hover:bg-[#3D5AFE] hover:text-white transition"
                            >
                              {ing.dni} <Copy className="w-3 h-3" />
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="p-3.5 font-medium">{e.profesional}</td>
                        <td className="p-3.5">
                          <select
                            value={e.estado || 'PENDIENTE'}
                            onChange={(ev) => updateEspecialistaEvolucion(e, ev.target.value)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border outline-none ${
                              isCargada
                                ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158] border-[#34C759]/30'
                                : e.estado === 'SIN EVOLUCION'
                                ? 'bg-[#FF3B30]/15 text-[#FF3B30] border-[#FF3B30]/30'
                                : 'bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A] border-[#FF9500]/30'
                            }`}
                          >
                            <option value="PENDIENTE">PENDIENTE VERIFICAR</option>
                            <option value="EVOLUCION CARGADA">EVOLUCIÓN CARGADA</option>
                            <option value="SIN EVOLUCION">SIN EVOLUCIÓN</option>
                            <option value="REALIZADO">REALIZADO</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-zinc-500 max-w-[200px] truncate" title={e.observaciones}>{e.observaciones}</td>
                        <td className="p-3.5 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            onClick={() => openEditEspecialista(e)}
                            title="Modificar control"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[#3D5AFE] hover:bg-[#3D5AFE]/10 font-semibold text-[11px]"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Modificar
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEspecialista(e.id)}
                            title="Eliminar control"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10 font-semibold text-[11px]"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== RP + 7 PEDIDOS PRECARGADOS + VADEMÉCUM ==================== */}
        {activeTab === 'rp' && (
          <RpModule
            ingresos={
              isInternacionUser
                ? ingresos.filter((ing) =>
                    internaciones.some(
                      (it) =>
                        it.estado === 'INTERNADO' &&
                        String(it.nroSiniestro || '').trim().toLowerCase() ===
                          String(ing.nroSiniestro || '').trim().toLowerCase()
                    )
                  )
                : ingresos
            }
            restrictToInternados={isInternacionUser}
            lockedMedicoId={isInternacionUser ? null : lockedMedicoId}
            medicos={medicos}
            nomenclador={nomenclador}
            vademecum={vademecum}
            setVademecum={setVademecum}
            logoUrl={logoUrl}
            lockedMedicoId={isInternacionUser ? null : lockedMedicoId}
            rpSiniestro={rpSiniestro}
            setRpSiniestro={setRpSiniestro}
            rpMedicoId={rpMedicoId}
            setRpMedicoId={setRpMedicoId}
            findIngreso={findIngreso}
            findMedico={findMedico}
            onSaveCustomVad={onSaveCustomVad}
            showToast={showToast}
            isGatti={isGattiSession}
            gattiPrestadores={gattiPrestadores}
            selectedPrestadorId={selectedPrestadorId}
            setSelectedPrestadorId={setSelectedPrestadorId}
            gattiPrivatePatients={gattiPrivatePatients}
            isPrivatePrestadorActive={isPrivatePrestadorActive}
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
          />
        )}

        {/* ==================== PROTOCOLO QUIRÚRGICO CON MEMORIA ==================== */}
        {activeTab === 'pq' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
            <div className={`no-print xl:col-span-5 ${cardCls} p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-lg font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  <Brain className="w-5 h-5 text-[#3D5AFE]" /> Protocolo Quirúrgico Inteligente
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#3D5AFE]/15 text-[#3D5AFE]">
                  {plantillasPq.length} en memoria
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-zinc-500">Paciente (autodetecta cirugía)</label>
                  <select value={pqSiniestro} onChange={(e) => handleSelectPqSiniestro(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                    <option value="">Seleccionar...</option>
                    {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Cirujano</label>
                  <select
                    value={lockedMedicoId || pqMedicoId}
                    disabled={Boolean(lockedMedicoId)}
                    onChange={(e) => setPqMedicoId(e.target.value)}
                    className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm ${lockedMedicoId ? 'opacity-75 cursor-not-allowed' : ''}`}
                  >
                    {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                </div>
              </div>

              {/* Banner inteligente de detección de cirugía */}
              {pqSurgeryBanner?.found && (
                <div className={`p-3 rounded-xl text-xs border ${
                  pqSurgeryBanner.memoryHit
                    ? 'bg-[#34C759]/10 border-[#34C759]/30 text-[#1D7A34] dark:text-[#30D158]'
                    : 'bg-[#FF9500]/10 border-[#FF9500]/30 text-[#A85500] dark:text-[#FF9F0A]'
                }`}>
                  <div className="font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {pqSurgeryBanner.memoryHit
                      ? `Protocolo cargado automáticamente desde Memoria (${pqSurgeryBanner.cirugia.codigo})`
                      : `Cirugía detectada (${pqSurgeryBanner.cirugia.codigo}) — Aún no está en memoria`}
                  </div>
                  <div className="mt-1 opacity-90">{pqSurgeryBanner.cirugia.tipoCirugia}</div>
                  {!pqSurgeryBanner.memoryHit && (
                    <button onClick={buscarProtocoloOnline} className="mt-2 inline-flex items-center gap-1.5 bg-[#3D5AFE] text-white px-3 py-1.5 rounded-lg text-[11px] font-semibold">
                      <Globe className="w-3.5 h-3.5" /> Buscar técnica quirúrgica online
                    </button>
                  )}
                </div>
              )}

              {/* Selector de Memoria */}
              <div>
                <label className="text-xs text-zinc-500">Cargar desde Memoria de Protocolos</label>
                <div className="flex flex-wrap gap-1.5 mt-1 max-h-24 overflow-y-auto">
                  {plantillasPq.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() => {
                        setPqCodigoOyt(pl.codigoOyt || '');
                        setPqTituloMemoria(pl.titulo);
                        setPqForm((prev) => ({
                          ...prev, diagPre: pl.diagPre, diagPost: pl.diagPost, hallazgos: pl.hallazgos || '', procedimiento: pl.procedimiento,
                        }));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                        darkMode ? 'bg-white/[0.05] border-white/10 hover:bg-[#3D5AFE] hover:text-white' : 'bg-[#F1F4FA] border-black/[0.06] hover:bg-[#3D5AFE] hover:text-white'
                      }`}
                    >
                      {pl.codigoOyt ? `[${pl.codigoOyt}] ` : ''}{pl.titulo.slice(0, 36)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-zinc-500">1er Ayudante</label>
                  <input value={pqForm.ayudante1} onChange={(e) => setPqForm({ ...pqForm, ayudante1: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">2do Ayudante</label>
                  <input value={pqForm.ayudante2} onChange={(e) => setPqForm({ ...pqForm, ayudante2: e.target.value })} placeholder="Opcional" className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Anestesista</label>
                  <input value={pqForm.anestesista} onChange={(e) => setPqForm({ ...pqForm, anestesista: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Tipo Anestesia</label>
                  <input value={pqForm.tipoAnestesia} onChange={(e) => setPqForm({ ...pqForm, tipoAnestesia: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Anatomía Patológica</label>
                  <input value={pqForm.anatomiaPatologica} onChange={(e) => setPqForm({ ...pqForm, anatomiaPatologica: e.target.value })} placeholder="NO / SI / Muestra..." className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Fecha</label>
                  <input type="date" value={pqForm.fecha} onChange={(e) => setPqForm({ ...pqForm, fecha: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-500">Diagnóstico Preoperatorio</label>
                <input value={pqForm.diagPre} onChange={(e) => setPqForm({ ...pqForm, diagPre: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Diagnóstico Postoperatorio</label>
                <input value={pqForm.diagPost} onChange={(e) => setPqForm({ ...pqForm, diagPost: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Hallazgos Intraoperatorios</label>
                <textarea rows={2} value={pqForm.hallazgos} onChange={(e) => setPqForm({ ...pqForm, hallazgos: e.target.value })} placeholder="Describí o modificá los hallazgos intraoperatorios..." className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Procedimiento Quirúrgico</label>
                <textarea rows={7} value={pqForm.procedimiento} onChange={(e) => setPqForm({ ...pqForm, procedimiento: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-xs font-mono`} />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button onClick={saveProtocoloEnMemoria} className="flex items-center justify-center gap-1.5 bg-[#AF52DE] hover:bg-[#9B42C8] text-white py-2.5 rounded-xl text-xs font-semibold">
                  <Brain className="w-4 h-4" /> Guardar en Memoria
                </button>
                <button onClick={buscarProtocoloOnline} className={`${btnSecondary} flex items-center justify-center gap-1.5 py-2.5 text-xs`}>
                  <Globe className="w-4 h-4 text-[#3D5AFE]" /> Buscar Online
                </button>
              </div>
              <button onClick={() => window.print()} className={`${btnPrimary} w-full flex items-center justify-center gap-2 py-2.5 text-sm`}>
                <Printer className="w-4 h-4" /> Imprimir / Guardar Protocolo PDF
              </button>
            </div>

            <div className="xl:col-span-7">
              <DocumentPQ ingreso={findIngreso(pqSiniestro)} medico={findMedico(lockedMedicoId || pqMedicoId)} form={pqForm} logoUrl={logoUrl} />
            </div>
          </div>
        )}

        {/* ==================== ALTA MÉDICA SRT REAL ==================== */}
        {activeTab === 'alta' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
            <div className={`no-print xl:col-span-4 ${cardCls} p-5 space-y-3 max-h-[90vh] overflow-y-auto`}>
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Alta Médica / Fin de Tratamiento (SRT)</h2>
              <div>
                <label className="text-xs text-zinc-500">N° de Siniestro</label>
                <select value={altaSiniestro} onChange={(e) => setAltaSiniestro(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Médico Firmante</label>
                <select value={altaMedicoId} onChange={(e) => setAltaMedicoId(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
              <div className="flex gap-3 text-xs pt-1">
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input type="checkbox" checked={altaForm.esAltaMedica} onChange={(e) => setAltaForm({ ...altaForm, esAltaMedica: e.target.checked })} /> Alta Médica
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input type="checkbox" checked={altaForm.esFinTratamiento} onChange={(e) => setAltaForm({ ...altaForm, esFinTratamiento: e.target.checked })} /> Fin de Tratamiento
                </label>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Contingencia</label>
                <select value={altaForm.tipoContingencia} onChange={(e) => setAltaForm({ ...altaForm, tipoContingencia: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`}>
                  <option>Accidente de trabajo</option>
                  <option>Accidente In Itinere</option>
                  <option>Enfermedad Profesional</option>
                  <option>Intercurrencia</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Diagnóstico</label>
                <input value={altaForm.diagnostico} onChange={(e) => setAltaForm({ ...altaForm, diagnostico: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Indicaciones / Tratamiento</label>
                <input value={altaForm.indicaciones} onChange={(e) => setAltaForm({ ...altaForm, indicaciones: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-zinc-500">Fecha Alta / Fin</label>
                  <input type="date" value={altaForm.fechaAlta} onChange={(e) => setAltaForm({ ...altaForm, fechaAlta: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Hora</label>
                  <input value={altaForm.horaAlta} onChange={(e) => setAltaForm({ ...altaForm, horaAlta: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Retorno al Trabajo</label>
                  <input type="date" value={altaForm.fechaRetorno} onChange={(e) => setAltaForm({ ...altaForm, fechaRetorno: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Motivo Cese ILT</label>
                  <select value={altaForm.motivoCese} onChange={(e) => setAltaForm({ ...altaForm, motivoCese: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`}>
                    <option>Alta Médica</option>
                    <option>Fin de tratamiento</option>
                    <option>Por derivación</option>
                    <option>Rechazo</option>
                    <option>Afección inculpable</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Secuelas Incap.', 'secuelas'],
                  ['Recalif. Prof.', 'recalificacion'],
                  ['Prest. Mantenim.', 'mantenimiento'],
                  ['Trat. Psicológico', 'psicologico'],
                  ['Est. Secuelas 886/17', 'estimacionSecuelas'],
                  ['Trat. Pendiente', 'tratamientoPendiente'],
                ].map(([lbl, key]) => (
                  <div key={key}>
                    <label className="text-zinc-500">{lbl}</label>
                    <select value={altaForm[key]} onChange={(e) => setAltaForm({ ...altaForm, [key]: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1 text-xs`}>
                      <option value="NO">NO</option>
                      <option value="SI">SI</option>
                    </select>
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    const ing = findIngreso(altaSiniestro);
                    if (ing && ing.estado !== 'ALTA') {
                      await darDeAltaPaciente(ing, true);
                    }
                    window.print();
                  }}
                  className={`${btnPrimary} w-full flex items-center justify-center gap-2 py-2.5 text-sm`}
                >
                  <Printer className="w-4 h-4" /> Registrar Alta e Imprimir PDF
                </button>
              </div>
            </div>
            <div className="xl:col-span-8">
              <DocumentAltaReal ingreso={findIngreso(altaSiniestro)} medico={findMedico(altaMedicoId)} form={altaForm} />
            </div>
          </div>
        )}

        {/* ==================== PMI REAL ==================== */}
        {activeTab === 'pmi' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
            <div className={`no-print xl:col-span-4 ${cardCls} p-5 space-y-3 max-h-[90vh] overflow-y-auto`}>
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Parte Médico de Ingreso (PMI Real)</h2>
              <div>
                <label className="text-xs text-zinc-500">N° de Siniestro</label>
                <select value={pmiSiniestro} onChange={(e) => setPmiSiniestro(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Médico Firmante</label>
                <select value={pmiMedicoId} onChange={(e) => setPmiMedicoId(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Tipo de Contingencia</label>
                <select value={pmiForm.tipoContingencia} onChange={(e) => setPmiForm({ ...pmiForm, tipoContingencia: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`}>
                  <option>Accidente de trabajo</option>
                  <option>Accidente en itinere</option>
                  <option>Enfermedad profesional</option>
                  <option>Intercurrencia</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-zinc-500">Inicio Inasistencia</label>
                  <input type="date" value={pmiForm.fechaInasistencia} onChange={(e) => setPmiForm({ ...pmiForm, fechaInasistencia: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">1ra Atención</label>
                  <input type="date" value={pmiForm.fechaAtencion} onChange={(e) => setPmiForm({ ...pmiForm, fechaAtencion: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} />
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Descripción del motivo de consulta</label>
                <textarea rows={3} value={pmiForm.motivoConsulta} onChange={(e) => setPmiForm({ ...pmiForm, motivoConsulta: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Diagnóstico</label>
                <input value={pmiForm.diagnostico} onChange={(e) => setPmiForm({ ...pmiForm, diagnostico: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Indicaciones / Tratamiento</label>
                <textarea rows={2} value={pmiForm.indicaciones} onChange={(e) => setPmiForm({ ...pmiForm, indicaciones: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-zinc-500">Baja Laboral</label>
                  <select value={pmiForm.bajaLaboral} onChange={(e) => setPmiForm({ ...pmiForm, bajaLaboral: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`}>
                    <option value="SI">SI</option>
                    <option value="NO">NO</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Próxima Revisión</label>
                  <input type="date" value={pmiForm.proximaRevision} onChange={(e) => setPmiForm({ ...pmiForm, proximaRevision: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} />
                </div>
              </div>
              <button onClick={() => window.print()} className={`${btnPrimary} w-full flex items-center justify-center gap-2 py-2.5 text-sm`}>
                <Printer className="w-4 h-4" /> Imprimir / Guardar PMI PDF
              </button>
            </div>
            <div className="xl:col-span-8">
              <DocumentPMIReal ingreso={findIngreso(pmiSiniestro)} medico={findMedico(pmiMedicoId)} form={pmiForm} />
            </div>
          </div>
        )}

        {/* ==================== LOGO Y FIRMAS DIGITALES ==================== */}
        {activeTab === 'firmas' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div>
              <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Logo y Firmas Digitales</h1>
              <p className="text-xs text-zinc-500">Se guardan en Supabase y se sincronizan en todas las PCs del departamento.</p>
            </div>
            <div className={`${cardCls} p-5 flex flex-wrap items-center justify-between gap-4`}>
              <div>
                <h2 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Logo Institucional</h2>
                <p className="text-xs text-zinc-500">Encabezado de RP, ECG y Protocolos Quirúrgicos.</p>
              </div>
              <div className="flex items-center gap-4">
                {logoUrl && <div className="bg-white p-2 rounded-xl border border-black/10"><img src={logoUrl} alt="Logo" className="h-12 w-auto object-contain" /></div>}
                <label className={`${btnPrimary} cursor-pointer flex items-center gap-2 px-4 py-2 text-xs`}>
                  <Upload className="w-4 h-4" /> Subir Logo PNG
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileToDataUrl(e.target.files?.[0], saveLogo)} />
                </label>
              </div>
            </div>

            <form onSubmit={addMedico} className={`${cardCls} p-4 grid grid-cols-1 md:grid-cols-4 gap-3`}>
              <input placeholder="Nombre completo (ej: DR. PEREZ JUAN)" value={newDoc.nombre} onChange={(e) => setNewDoc({ ...newDoc, nombre: e.target.value })} className={`${inputCls} px-3 py-2 text-sm`} />
              <input placeholder="Especialidad" value={newDoc.especialidad} onChange={(e) => setNewDoc({ ...newDoc, especialidad: e.target.value })} className={`${inputCls} px-3 py-2 text-sm`} />
              <input placeholder="Matrícula (ej: M.P. 12345)" value={newDoc.matricula} onChange={(e) => setNewDoc({ ...newDoc, matricula: e.target.value })} className={`${inputCls} px-3 py-2 text-sm`} />
              <button type="submit" className="bg-[#34C759] hover:bg-[#2DB84D] text-white rounded-xl text-sm font-semibold">+ Agregar Médico</button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {medicos.map((m) => (
                <div key={m.id} className={`${cardCls} p-4 flex flex-col justify-between gap-3`}>
                  <div>
                    <div className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{m.nombre}</div>
                    <div className="text-xs text-zinc-500">{m.especialidad} · {m.matricula}</div>
                  </div>
                  <div className="bg-white rounded-xl h-24 flex items-center justify-center p-2 border border-black/[0.08]">
                    {m.firmaUrl ? <img src={m.firmaUrl} alt={m.nombre} className="max-h-20 w-auto object-contain signature-blend" /> : <span className="text-xs text-zinc-400">Sin firma cargada</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#34C759] shrink-0" />
                    <span>Acceso gestionado mediante Supabase Auth</span>
                  </div>
                  <label className={`${btnSecondary} cursor-pointer text-center py-2 text-xs`}>
                    Subir Firma PNG / JPG
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileToDataUrl(e.target.files?.[0], (url) => saveFirmaMedico(m.id, url))} />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== PACIENTES PRIVADOS / OBRAS SOCIALES (SOLO PRESTADOR NO-POLICLÍNICA DE GATTI) ==================== */}
        {activeTab === 'pacientes_gatti' && isGattiSession && (isPrivatePrestadorActive || isSecre) && (
          <GattiPrivatePatientsModule
            pacientes={gattiPrivatePatients}
            obrasSociales={gattiObrasSociales}
            activePrestador={activePrestadorObj}
            onSavePaciente={saveGattiPrivatePaciente}
            onDeletePaciente={deleteGattiPrivatePaciente}
            onAddObraSocial={addGattiObraSocial}
            isSecre={isSecre}
            onGoToRpWithPaciente={(pac) => {
              setRpSiniestro(pac.nroSiniestro);
              setActiveTab('rp');
              showToast(`Receta RP lista para ${pac.apellidoNombre} (${pac.obraSocial})`);
            }}
            onGoToPqWithPaciente={
              isSecre
                ? null
                : (pac) => {
                    setPqSiniestro(pac.nroSiniestro);
                    setActiveTab('pq');
                  }
            }
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
          />
        )}

        {/* ==================== MIS PRESTADORES (EXCLUSIVO DR. GATTI 10165) ==================== */}
        {activeTab === 'laboratorio_nbu' && session?.rawRol === 'superadmin' && (
          <LaboratorioNBU darkMode={darkMode} showToast={showToast} />
        )}

        {activeTab === 'chat_interno' && (
          <SlackChatModule session={session} darkMode={darkMode} showToast={showToast} />
        )}

        {activeTab === 'prestadores' && isGattiSession && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div>
              <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                Mis Prestadores y Consultorios — {session?.nombre}
              </h1>
              <p className="text-xs text-zinc-500">
                Cargá los prestadores o consultorios donde trabajás con su foto/logo. Después podés elegir cuál usar directamente en RP + Vademécum.
              </p>
            </div>

            <form onSubmit={addGattiPrestador} className={`${cardCls} p-5 space-y-4`}>
              <h2 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Agregar nuevo prestador / consultorio</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-zinc-500">Nombre del Prestador / Consultorio *</label>
                  <input
                    required
                    value={newPrestador.nombre}
                    onChange={(e) => setNewPrestador({ ...newPrestador, nombre: e.target.value })}
                    placeholder="Ej: CONSULTORIO PRIVADO DR. GATTI"
                    className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500">Dirección</label>
                  <input
                    value={newPrestador.direccion}
                    onChange={(e) => setNewPrestador({ ...newPrestador, direccion: e.target.value })}
                    placeholder="Ej: Av. Mitre 450 - San Rafael"
                    className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500">Teléfono</label>
                  <input
                    value={newPrestador.telefono}
                    onChange={(e) => setNewPrestador({ ...newPrestador, telefono: e.target.value })}
                    placeholder="Ej: Tel. 2604-XXXXXX"
                    className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-3">
                  {newPrestador.logoUrl && (
                    <div className="bg-white p-1.5 rounded-xl border border-black/10">
                      <img src={newPrestador.logoUrl} alt="Preview" className="h-12 w-auto object-contain" />
                    </div>
                  )}
                  <label className={`${btnSecondary} cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 text-xs`}>
                    <Upload className="w-4 h-4 text-[#3D5AFE]" /> {newPrestador.logoUrl ? 'Cambiar foto / logo' : 'Subir foto del consultorio / logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileToDataUrl(e.target.files?.[0], (url) => setNewPrestador((p) => ({ ...p, logoUrl: url })))}
                    />
                  </label>
                </div>
                <button type="submit" className={`${btnPrimary} px-5 py-2.5 text-sm inline-flex items-center gap-2`}>
                  <Plus className="w-4 h-4" /> Guardar Prestador
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Prestador base: Policlínica */}
              <div
                onClick={() => setSelectedPrestadorId('default')}
                className={`${cardCls} card-interactive p-4 cursor-pointer flex flex-col justify-between gap-3 ${
                  selectedPrestadorId === 'default' ? 'ring-2 ring-[#3D5AFE]' : ''
                }`}
              >
                <div className="bg-white rounded-xl h-20 flex items-center justify-center p-2 border border-black/[0.06]">
                  {logoUrl ? <img src={logoUrl} alt="Policlínica" className="max-h-16 w-auto object-contain" /> : <span className="text-xs font-bold text-sky-700">POLICLÍNICA SAN RAFAEL</span>}
                </div>
                <div>
                  <div className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Policlínica San Rafael · A.M.E.G.</div>
                  <div className="text-xs text-zinc-500">Coronel Suárez 1000 - San Rafael</div>
                </div>
                <div className="text-[11px] font-semibold text-[#3D5AFE]">
                  {selectedPrestadorId === 'default' ? '✓ Prestador activo en RP' : 'Tocar para seleccionar'}
                </div>
              </div>

              {/* Prestadores propios de Gatti */}
              {gattiPrestadores.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPrestadorId(p.id)}
                  className={`${cardCls} card-interactive p-4 cursor-pointer flex flex-col justify-between gap-3 ${
                    selectedPrestadorId === p.id ? 'ring-2 ring-[#3D5AFE]' : ''
                  }`}
                >
                  <div className="bg-white rounded-xl h-20 flex items-center justify-center p-2 border border-black/[0.06]">
                    {p.logoUrl ? <img src={p.logoUrl} alt={p.nombre} className="max-h-16 w-auto object-contain" /> : <span className="text-xs text-zinc-400">Sin foto/logo</span>}
                  </div>
                  <div>
                    <div className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{p.nombre}</div>
                    <div className="text-xs text-zinc-500">{p.direccion || 'Sin dirección'}</div>
                    <div className="text-xs text-zinc-500">{p.telefono || ''}</div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-semibold text-[#3D5AFE]">
                      {selectedPrestadorId === p.id ? '✓ Prestador activo en RP' : 'Tocar para seleccionar'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGattiPrestador(p.id);
                      }}
                      className="p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10"
                      title="Eliminar prestador"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      
        <footer className="no-print max-w-7xl mx-auto mt-8 pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>ART PRO · Policlínica San Rafael A.M.E.G.</span>
          <span className="font-semibold">development Rodrigo Funes</span>
        </footer>
      </main>

      {/* ==================== MODAL INGRESO (CON MEMORIA DNI + MEMORIA EMPRESA/CUIT + LOGOS ART) ==================== */}
      {showIngModal && (() => {
        const selectedBrand = getArtBrand(ingForm.art, artCatalog);
        const filteredEmpSuggestions = ingForm.empresa.trim()
          ? empresasCatalog
              .filter(
                (e) =>
                  e.empresa.includes(ingForm.empresa.trim().toUpperCase()) ||
                  (e.cuit && e.cuit.includes(ingForm.empresa.trim()))
              )
              .slice(0, 6)
          : empresasCatalog.slice(0, 6);

        return (
          <div className="modal-overlay fixed inset-0 bg-[#060912]/50 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <form onSubmit={saveIngreso} className={`${cardCls} animate-modal-enter max-w-4xl w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  {editingIng ? 'Editar Ingreso' : 'Nuevo Ingreso ART'}
                </h2>
                <div
                  style={{
                    backgroundColor: selectedBrand.bg,
                    borderColor: selectedBrand.color + '66',
                    color: selectedBrand.darkBg ? '#FFFFFF' : selectedBrand.color,
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-bold border"
                >
                  {selectedBrand.logoUrl && (
                    <span
                      className="inline-flex items-center justify-center px-1 py-0.5 rounded"
                      style={{ backgroundColor: selectedBrand.darkBg ? '#0F2933' : '#FFFFFF' }}
                    >
                      <img src={selectedBrand.logoUrl} alt={selectedBrand.nombre} className="h-4 w-auto object-contain" />
                    </span>
                  )}
                  <span>{selectedBrand.nombre}</span>
                </div>
              </div>

              {/* Banner inteligente cuando el DNI ya existe en memoria */}
              {!editingIng && dniMemoryMatches.length > 0 && (
                <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                  darkMode ? 'bg-[#3D5AFE]/15 border-[#3D5AFE]/40 text-zinc-100' : 'bg-[#3D5AFE]/[0.07] border-[#3D5AFE]/30 text-[#0E1424]'
                }`}>
                  <div className="font-bold text-[#3D5AFE] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    Paciente encontrado en memoria ({dniMemoryMatches.length} siniestro(s) anterior(es): {dniMemoryMatches.map((m) => m.nroSiniestro).join(', ')})
                  </div>
                  <div className="text-[11px] opacity-90">
                    Se precargaron todos sus datos personales, domicilio, teléfono y empresa. Ingresá el <strong>nuevo N° de Siniestro</strong> y revisá si cambió teléfono o dirección.
                  </div>
                  <label className="inline-flex items-center gap-2 text-[11px] font-semibold cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={updatePrevDniAddress}
                      onChange={(e) => setUpdatePrevDniAddress(e.target.checked)}
                    />
                    Actualizar también teléfono y dirección en su ficha anterior (evita direcciones duplicadas)
                  </label>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-zinc-500">DNI * (8 dígitos · ceros a la izq.)</label>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={8}
                    value={ingForm.dni}
                    onChange={(e) => handleDniChangeWithMemory(e.target.value)}
                    onBlur={(e) => {
                      const padded = formatDni8(e.target.value);
                      if (padded) handleDniChangeWithMemory(padded);
                    }}
                    placeholder="Ej: 08123456"
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-mono`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500">N° Siniestro *</label>
                  <input
                    required
                    inputMode="numeric"
                    value={ingForm.nroSiniestro}
                    onChange={(e) =>
                      setIngForm({ ...ingForm, nroSiniestro: sanitizeSiniestroInput(e.target.value) })
                    }
                    placeholder="Solo números (sin 0 inicial)"
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-mono`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500">HC * (8 dígitos · ceros a la izq.)</label>
                  <input
                    inputMode="numeric"
                    maxLength={8}
                    value={ingForm.hc}
                    onChange={(e) =>
                      setIngForm({ ...ingForm, hc: String(e.target.value || '').replace(/\D/g, '').slice(0, 8) })
                    }
                    onBlur={(e) =>
                      setIngForm({ ...ingForm, hc: formatHc8(e.target.value) })
                    }
                    placeholder="Ej: 00350530"
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-mono`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500">Sexo *</label>
                  <select value={ingForm.sexo} onChange={(e) => setIngForm({ ...ingForm, sexo: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`}>
                    <option value="M">M</option>
                    <option value="F">F</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-zinc-500">Apellido y Nombre *</label>
                  <input required value={ingForm.apellidoNombre} onChange={(e) => setIngForm({ ...ingForm, apellidoNombre: e.target.value.toUpperCase() })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-500">ART / Seguro *</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCatalogManageModal({ type: 'art', editingKey: null, editValue: '', editCuit: '' })}
                        className="text-[10px] font-bold text-zinc-500 hover:text-[#3D5AFE] hover:underline"
                      >
                        Editar / Borrar
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddArtModal(true)}
                        className="text-[10px] font-bold text-[#3D5AFE] hover:underline"
                      >
                        + Nueva ART
                      </button>
                    </div>
                  </div>
                  <select
                    value={ingForm.art}
                    onChange={(e) => setIngForm({ ...ingForm, art: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-semibold`}
                  >
                    {artCatalog.map((a) => (
                      <option key={a.id} value={a.nombre}>{a.nombre}</option>
                    ))}
                    {!artCatalog.some((a) => normalizeArtKey(a.nombre) === normalizeArtKey(ingForm.art)) && ingForm.art && (
                      <option value={ingForm.art}>{ingForm.art}</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500">Teléfono Móvil *</label>
                  <input value={ingForm.telefono} onChange={(e) => setIngForm({ ...ingForm, telefono: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
                </div>

                <div><label className="text-zinc-500">Fecha Siniestro *</label><input type="date" value={ingForm.fechaSiniestro} onChange={(e) => setIngForm({ ...ingForm, fechaSiniestro: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>
                <div><label className="text-zinc-500">Fecha Atención *</label><input type="date" value={ingForm.fechaAtencion} onChange={(e) => setIngForm({ ...ingForm, fechaAtencion: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>
                <div><label className="text-zinc-500">Fecha Nacimiento *</label><input type="date" value={ingForm.fechaNac} onChange={(e) => setIngForm({ ...ingForm, fechaNac: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>

                {/* Lista desplegable estricta + "+ Agregar" para Profesional 1ra Atención */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-500">Prof. 1ra Atención *</label>
<span className="text-[10px] text-zinc-400">Solo Logo y firmas</span>
                  </div>
                  <select
                    value={ingForm.profesional1ra}
                    onChange={(e) => setIngForm({ ...ingForm, profesional1ra: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-semibold`}
                  >
                    <option value="">Seleccionar profesional...</option>
                    {medicosSistemaCatalog.map((mDoc) => (
                      <option key={mDoc.matKey} value={mDoc.nombre}>{mDoc.nombre} (Mat. {mDoc.matricula || mDoc.id})</option>
                    ))}
                    {ingForm.profesional1ra && !medicosMemoriaCatalog.includes(ingForm.profesional1ra) && (
                      <option value={ingForm.profesional1ra}>{ingForm.profesional1ra}</option>
                    )}
                  </select>
                </div>

                {/* Lista desplegable estricta + "+ Agregar" para Derivación */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-500">Derivación *</label>
<span className="text-[10px] text-zinc-400">Solo Logo y firmas</span>
                  </div>
                  <select
                    value={ingForm.derivacion}
                    onChange={(e) => setIngForm({ ...ingForm, derivacion: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-semibold`}
                  >
                    <option value="">Seleccionar derivación...</option>
                    {derivacionesMemoriaCatalog.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                    {ingForm.derivacion && !derivacionesMemoriaCatalog.includes(ingForm.derivacion) && (
                      <option value={ingForm.derivacion}>{ingForm.derivacion}</option>
                    )}
                  </select>
                </div>

                {/* Lista desplegable estricta + "+ Agregar" para Profesional Tratante */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-500">Profesional Tratante *</label>
<span className="text-[10px] text-zinc-400">Solo Logo y firmas</span>
                  </div>
                  <select
                    value={ingForm.profesional}
                    onChange={(e) => setIngForm({ ...ingForm, profesional: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-semibold`}
                  >
                    <option value="">Seleccionar profesional...</option>
                    {medicosSistemaCatalog.map((mDoc) => (
                      <option key={mDoc.matKey} value={mDoc.nombre}>{mDoc.nombre} (Mat. {mDoc.matricula || mDoc.id})</option>
                    ))}
                    {ingForm.profesional && !medicosMemoriaCatalog.includes(ingForm.profesional) && (
                      <option value={ingForm.profesional}>{ingForm.profesional}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-zinc-500">Ministerio / Área (opcional)</label>
                  <input
                    value={ingForm.dependencia || ''}
                    onChange={(e) => setIngForm({ ...ingForm, dependencia: e.target.value.toUpperCase() })}
                    placeholder="Ej: MIN. SEGURIDAD / EDUCACIÓN"
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`}
                  />
                </div>
                <div><label className="text-zinc-500">Estado *</label><select value={ingForm.estado} onChange={(e) => setIngForm({ ...ingForm, estado: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`}><option>ACTIVO</option><option>EN TRATAMIENTO</option><option>CIRUGIA</option><option>ALTA</option></select></div>

                {/* Lista desplegable estricta + "+ Agregar" para Empresa (con CUIT vinculado) */}
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-500">Empresa * (selección sin duplicados)</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCatalogManageModal({ type: 'empresa', editingKey: null, editValue: '', editCuit: '' })}
                        className="text-[10px] font-bold text-zinc-500 hover:text-[#3D5AFE] hover:underline"
                      >
                        Editar / Borrar
                      </button>
                      <button
                        type="button"
                        onClick={() => setMemoryAddModal({ type: 'empresa', value: '', cuit: '' })}
                        className="text-[10px] font-bold text-[#3D5AFE] hover:underline"
                      >
                        + Agregar empresa nueva
                      </button>
                    </div>
                  </div>
                  <select
                    value={ingForm.empresa}
                    onChange={(e) => {
                      const chosen = e.target.value;
                      const found = empresasCatalog.find((empItem) => empItem.empresa === chosen);
                      setIngForm((prev) => ({
                        ...prev,
                        empresa: chosen,
                        cuit: found?.cuit ? found.cuit : prev.cuit,
                      }));
                    }}
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-semibold`}
                  >
                    <option value="">Seleccionar empresa ({empresasCatalog.length} cargadas)...</option>
                    {empresasCatalog.map((empItem) => (
                      <option key={empItem.empresa} value={empItem.empresa}>
                        {empItem.empresa}{empItem.cuit ? ` · CUIT ${empItem.cuit}` : ''}
                      </option>
                    ))}
                    {ingForm.empresa && !empresasCatalog.some((empItem) => empItem.empresa === ingForm.empresa) && (
                      <option value={ingForm.empresa}>{ingForm.empresa}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-zinc-500 font-semibold">CUIT Empresa *</label>
                  <input
                    value={ingForm.cuit}
                    onChange={(e) => handleCuitInput(e.target.value)}
                    placeholder="30-XXXXXXXX-X"
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-mono`}
                  />
                </div>

                {/* Lista desplegable estricta + "+ Agregar" para Domicilio (Calle) */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-500">Domicilio (Calle) *</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCatalogManageModal({ type: 'calle', editingKey: null, editValue: '', editCuit: '' })}
                        className="text-[10px] font-bold text-zinc-500 hover:text-[#3D5AFE] hover:underline"
                      >
                        Editar / Borrar
                      </button>
                      <button
                        type="button"
                        onClick={() => setMemoryAddModal({ type: 'calle', value: '' })}
                        className="text-[10px] font-bold text-[#3D5AFE] hover:underline"
                      >
                        + Agregar calle
                      </button>
                    </div>
                  </div>
                  <select
                    value={ingForm.domicilio}
                    onChange={(e) => setIngForm({ ...ingForm, domicilio: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm font-semibold`}
                  >
                    <option value="">Seleccionar calle ({callesMemoriaCatalog.length} cargadas)...</option>
                    {callesMemoriaCatalog.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                    {ingForm.domicilio && !callesMemoriaCatalog.includes(ingForm.domicilio) && (
                      <option value={ingForm.domicilio}>{ingForm.domicilio}</option>
                    )}
                  </select>
                </div>
                <div><label className="text-zinc-500">N°</label><input value={ingForm.nro} onChange={(e) => setIngForm({ ...ingForm, nro: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>
                <div><label className="text-zinc-500">Piso / Dpto</label><div className="flex gap-1 mt-1"><input placeholder="Piso" value={ingForm.piso} onChange={(e) => setIngForm({ ...ingForm, piso: e.target.value })} className={`${inputCls} w-1/2 px-2 py-1.5 text-sm`} /><input placeholder="Dpto" value={ingForm.dpto} onChange={(e) => setIngForm({ ...ingForm, dpto: e.target.value })} className={`${inputCls} w-1/2 px-2 py-1.5 text-sm`} /></div></div>
                <div><label className="text-zinc-500">Localidad</label><input value={ingForm.localidad} onChange={(e) => setIngForm({ ...ingForm, localidad: e.target.value.toUpperCase() })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>
                <div><label className="text-zinc-500">Provincia</label><input value={ingForm.provincia} onChange={(e) => setIngForm({ ...ingForm, provincia: e.target.value.toUpperCase() })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>
                <div className="md:col-span-4"><label className="text-zinc-500">Observación</label><input value={ingForm.observacion} onChange={(e) => setIngForm({ ...ingForm, observacion: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} /></div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                <button type="button" onClick={() => setShowIngModal(false)} className={`${btnSecondary} px-4 py-2 text-sm`}>Cancelar</button>
                <button type="submit" className={`${btnPrimary} px-5 py-2 text-sm`}>Guardar</button>
              </div>
            </form>
          </div>
        );
      })()}

      {/* ==================== MODAL EDITAR / BORRAR CATÁLOGOS DE INGRESOS ==================== */}
      {catalogManageModal && catalogManageModal.type !== 'medico' && catalogManageModal.type !== 'derivacion' && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/65 backdrop-blur-md z-[75] flex items-center justify-center p-4">
          <div className={`${cardCls} max-w-xl w-full p-6 space-y-4 max-h-[85vh] flex flex-col shadow-2xl`}>
            <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
              <div>
                <h2 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  Editar o Borrar —{' '}
                  {catalogManageModal.type === 'art' && 'ART / Seguros'}
                  {catalogManageModal.type === 'medico' && 'Profesionales en Memoria'}
                  {catalogManageModal.type === 'derivacion' && 'Derivaciones en Memoria'}
                  {catalogManageModal.type === 'empresa' && 'Empresas y CUIT en Memoria'}
                  {catalogManageModal.type === 'calle' && 'Calles / Domicilios en Memoria'}
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Corregí duplicados o errores de escritura editando el nombre o borrá el registro que no va.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatalogManageModal(null)}
                className={`${btnSecondary} p-2`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 space-y-2 pr-1 text-xs">
              {getCatalogListByType(catalogManageModal.type).map((row) => {
                const isEditingThis = catalogManageModal.editingKey === row.key;
                return (
                  <div
                    key={row.key}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                      darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F1F4FA] border-black/[0.06]'
                    }`}
                  >
                    {isEditingThis ? (
                      <div className="flex-1 flex flex-wrap items-center gap-1.5">
                        <input
                          autoFocus
                          value={catalogManageModal.editValue}
                          onChange={(e) =>
                            setCatalogManageModal((prev) => ({
                              ...prev,
                              editValue: e.target.value.toUpperCase(),
                            }))
                          }
                          className={`${inputCls} flex-1 min-w-[160px] px-2.5 py-1 text-xs font-bold`}
                        />
                        {catalogManageModal.type === 'empresa' && (
                          <input
                            value={catalogManageModal.editCuit}
                            onChange={(e) =>
                              setCatalogManageModal((prev) => ({ ...prev, editCuit: e.target.value }))
                            }
                            placeholder="CUIT"
                            className={`${inputCls} w-32 px-2 py-1 text-xs font-mono`}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleRenameCatalogItem(
                              catalogManageModal.type,
                              row.key,
                              catalogManageModal.editValue,
                              catalogManageModal.editCuit,
                              catalogManageModal.targetField
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#34C759] text-white text-[11px] font-bold"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCatalogManageModal((prev) => ({
                              ...prev,
                              editingKey: null,
                              editValue: '',
                              editCuit: '',
                            }))
                          }
                          className="px-2 py-1 rounded-lg text-zinc-500 hover:bg-black/5 text-[11px]"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <div className={`font-bold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                            {row.label}
                          </div>
                          <div className="text-[10px] text-zinc-500">{row.sub}</div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setCatalogManageModal((prev) => ({
                                ...prev,
                                editingKey: row.key,
                                editValue: row.label,
                                editCuit: row.cuit || '',
                              }))
                            }
                            title="Editar"
                            className="p-1.5 rounded-lg text-[#3D5AFE] hover:bg-[#3D5AFE]/10"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteCatalogItem(
                                catalogManageModal.type,
                                row.key,
                                catalogManageModal.targetField
                              )
                            }
                            title="Borrar"
                            className="p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2 border-t border-black/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setCatalogManageModal(null)}
                className={`${btnPrimary} px-4 py-2 text-xs`}
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUB-MODAL AGREGAR VALOR NUEVO A MEMORIA (SIN DUPLICADOS) ==================== */}
      {memoryAddModal && memoryAddModal.type !== 'medico' && memoryAddModal.type !== 'derivacion' && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/65 backdrop-blur-md z-[70] flex items-center justify-center p-4">
          <form onSubmit={handleSaveNewMemoryCatalogItem} className={`${cardCls} max-w-md w-full p-6 space-y-4 shadow-2xl`}>
            <h2 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
              {memoryAddModal.type === 'medico' && 'Agregar Profesional Nuevo a Memoria'}
              {memoryAddModal.type === 'derivacion' && 'Agregar Derivación Nueva a Memoria'}
              {memoryAddModal.type === 'empresa' && 'Agregar Empresa Nueva a Memoria'}
              {memoryAddModal.type === 'calle' && 'Agregar Calle Nueva a Memoria'}
            </h2>
            <p className="text-[11px] text-zinc-500">
              Se guarda en mayúsculas estandarizadas y queda disponible en la lista desplegable para evitar duplicados por errores de tipeo.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-500 font-semibold">
                  {memoryAddModal.type === 'medico' && 'Apellido y Nombre del Profesional *'}
                  {memoryAddModal.type === 'derivacion' && 'Especialidad / Derivación *'}
                  {memoryAddModal.type === 'empresa' && 'Razón Social / Nombre de Empresa *'}
                  {memoryAddModal.type === 'calle' && 'Nombre de la Calle *'}
                </label>
                <input
                  required
                  autoFocus
                  value={memoryAddModal.value}
                  onChange={(e) => setMemoryAddModal({ ...memoryAddModal, value: e.target.value.toUpperCase() })}
                  placeholder={
                    memoryAddModal.type === 'medico'
                      ? 'Ej: DR. PÉREZ JUAN'
                      : memoryAddModal.type === 'derivacion'
                      ? 'Ej: TRAUMATOLOGIA'
                      : memoryAddModal.type === 'empresa'
                      ? 'Ej: BODEGA BIANCHI S.A.'
                      : 'Ej: AV. HIPÓLITO YRIGOYEN'
                  }
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>
              {memoryAddModal.type === 'empresa' && (
                <div>
                  <label className="text-zinc-500 font-semibold">CUIT de la Empresa *</label>
                  <input
                    required
                    value={memoryAddModal.cuit || ''}
                    onChange={(e) => setMemoryAddModal({ ...memoryAddModal, cuit: e.target.value })}
                    placeholder="30-XXXXXXXX-X"
                    className={`${inputCls} w-full mt-1 px-3 py-2 text-sm font-mono`}
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setMemoryAddModal(null)} className={`${btnSecondary} px-4 py-2 text-xs`}>
                Cancelar
              </button>
              <button type="submit" className={`${btnPrimary} px-4 py-2 text-xs`}>
                Guardar y Seleccionar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL AGREGAR ART / SEGURO A FUTURO ==================== */}
      {showAddArtModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <form onSubmit={addCustomArt} className={`${cardCls} max-w-md w-full p-6 space-y-4 shadow-2xl`}>
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Agregar ART o Compañía de Seguros</h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-500">Nombre de la ART / Seguro *</label>
                <input
                  required
                  value={newArtForm.nombre}
                  onChange={(e) => setNewArtForm({ ...newArtForm, nombre: e.target.value.toUpperCase() })}
                  placeholder="Ej: GALENO ART / SWISS MEDICAL ART"
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>
              <div>
                <label className="text-zinc-500">Color identificatorio</label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={newArtForm.color}
                    onChange={(e) => setNewArtForm({ ...newArtForm, color: e.target.value })}
                    className="h-9 w-14 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  <span className="font-mono text-xs">{newArtForm.color}</span>
                </div>
              </div>
              <div>
                <label className="text-zinc-500">Logo (opcional)</label>
                <div className="flex items-center gap-3 mt-1">
                  {newArtForm.logoUrl && (
                    <div className="bg-white p-1.5 rounded-lg border border-black/10">
                      <img src={newArtForm.logoUrl} alt="Logo ART" className="h-8 w-auto object-contain" />
                    </div>
                  )}
                  <label className={`${btnSecondary} cursor-pointer inline-flex items-center gap-2 px-3 py-2 text-xs`}>
                    <Upload className="w-3.5 h-3.5 text-[#3D5AFE]" /> Subir imagen logo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileToDataUrl(e.target.files?.[0], (url) => setNewArtForm((p) => ({ ...p, logoUrl: url })))}
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setShowAddArtModal(false)} className={`${btnSecondary} px-4 py-2 text-sm`}>Cancelar</button>
              <button type="submit" className={`${btnPrimary} px-5 py-2 text-sm`}>Guardar ART</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL CIRUGÍA (CON 668 CÓDIGOS NUN 6TA) ==================== */}
      {showCxModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form onSubmit={saveCirugia} className={`${cardCls} animate-modal-enter max-w-2xl w-full p-6 space-y-4 shadow-2xl`}>
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Nueva Cirugía — Nomenclador OYT 6ta Ed. ({nomenclador.length} códigos)</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-zinc-500">Paciente (Siniestro) *</label>
                <select required value={cxForm.nroSiniestro} onChange={(e) => setCxForm({ ...cxForm, nroSiniestro: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-zinc-500">Profesional</label>
                <select value={cxForm.profesional} onChange={(e) => setCxForm({ ...cxForm, profesional: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  {medicos.map((m) => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap gap-1">
                {['TODAS', 'MIEMBRO SUPERIOR', 'RODILLA', 'PIERNA Y PIE', 'PELVIS Y CADERA', 'COLUMNA VERTEBRAL'].map((reg) => (
                  <button type="button" key={reg} onClick={() => setOytRegionFilter(reg)} className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    oytRegionFilter === reg ? 'bg-[#3D5AFE] text-white' : darkMode ? 'bg-white/10 text-zinc-300' : 'bg-[#F1F4FA] text-zinc-600'
                  }`}>{reg}</button>
                ))}
              </div>
              <input value={oytQuery} onChange={(e) => setOytQuery(e.target.value)} placeholder="Buscar código (ej: RO0703, MS0523) o palabra (ej: LCA, manguito, menisco)..." className={`${inputCls} w-full px-3 py-2 text-sm`} />
              <div className={`rounded-xl max-h-36 overflow-y-auto divide-y border ${darkMode ? 'bg-black/40 border-white/10 divide-white/10' : 'bg-[#F1F4FA] border-black/[0.06] divide-black/[0.05]'}`}>
                {filteredOyt.map((n) => (
                  <button
                    type="button"
                    key={n.codigo}
                    onClick={() => {
                      if (!cxPracticas.some((p) => p.codigo === n.codigo)) {
                        setCxPracticas((prev) => [...prev, n]);
                      }
                      setOytQuery('');
                    }}
                    className={`w-full text-left p-2 text-xs transition ${darkMode ? 'hover:bg-[#3D5AFE]/20' : 'hover:bg-[#3D5AFE]/10'}`}
                  >
                    <span className="font-mono font-bold text-[#3D5AFE]">+ {n.codigoFmt || n.codigo}</span>{' '}
                    <span className="text-[10px] font-semibold text-zinc-500">({n.complejidad})</span> — {n.descripcion}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista de prácticas agregadas a esta única cirugía */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-zinc-500">
                  Códigos incluidos en esta cirugía ({cxPracticas.length})
                </label>
                {cxPracticas.length > 0 && (
                  <button type="button" onClick={() => setCxPracticas([])} className="text-[11px] text-[#FF3B30] hover:underline">
                    Limpiar
                  </button>
                )}
              </div>
              {cxPracticas.length > 0 ? (
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {cxPracticas.map((p, idx) => (
                    <div key={p.codigo} className={`flex items-start justify-between gap-2 p-2 rounded-xl text-xs border ${darkMode ? 'bg-white/[0.04] border-white/10' : 'bg-[#F1F4FA] border-black/[0.06]'}`}>
                      <div>
                        <span className="font-mono font-bold text-[#3D5AFE]">{idx + 1}) {p.codigoFmt || p.codigo}</span>{' '}
                        <span className="text-[10px] text-zinc-500">({p.complejidad})</span> — {p.descripcion}
                      </div>
                      <button type="button" onClick={() => setCxPracticas((prev) => prev.filter((x) => x.codigo !== p.codigo))} className="text-zinc-400 hover:text-[#FF3B30] shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <input
                  value={cxForm.tipoCirugia}
                  onChange={(e) => setCxForm({ ...cxForm, tipoCirugia: e.target.value })}
                  placeholder="Tocá 1 o más códigos arriba (o escribí una práctica manual)..."
                  className={`${inputCls} w-full px-2.5 py-1.5 text-sm`}
                />
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div><label className="text-zinc-500">Fecha CX</label><input type="date" value={cxForm.fechaCx} onChange={(e) => setCxForm({ ...cxForm, fechaCx: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} /></div>
              <div><label className="text-zinc-500">Hora</label><input value={cxForm.hora} onChange={(e) => setCxForm({ ...cxForm, hora: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`} /></div>
              <div><label className="text-zinc-500">Arco en C</label><select value={cxForm.arcoC} onChange={(e) => setCxForm({ ...cxForm, arcoC: e.target.value })} className={`${inputCls} w-full mt-1 px-2 py-1.5 text-sm`}><option value="NO">NO</option><option value="SI">SI</option></select></div>
            </div>



            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setShowCxModal(false)} className={`${btnSecondary} px-4 py-2 text-sm`}>Cancelar</button>
              <button type="submit" className={`${btnPrimary} px-5 py-2 text-sm`}>Guardar Cirugía</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL ESPECIALISTA ==================== */}
      {showEspModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form onSubmit={saveEspecialista} className={`${cardCls} animate-modal-enter max-w-lg w-full p-6 space-y-4 shadow-2xl`}>
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{editingEsp ? 'Modificar Control con Especialista' : 'Nuevo Control con Especialista'}</h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-500">Paciente (Siniestro)</label>
                <select required value={espForm.nroSiniestro} onChange={(e) => setEspForm({ ...espForm, nroSiniestro: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-zinc-500">Especialidad</label>
                  <select value={espForm.especialidad} onChange={(e) => setEspForm({ ...espForm, especialidad: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                    {especialidadesUnificadasCatalog.map((espObj) => (
                      <option key={espObj.key} value={espObj.label}>
                        {espObj.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500">Fecha Atención</label>
                  <input type="date" value={espForm.fechaAtencion} onChange={(e) => setEspForm({ ...espForm, fechaAtencion: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`} />
                </div>
              </div>
              <div>
                <label className="text-zinc-500">Profesional</label>
                <select value={espForm.profesional} onChange={(e) => setEspForm({ ...espForm, profesional: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  {medicos.map((m) => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-zinc-500">Estado de Evolución / Control</label>
                <select value={espForm.estado} onChange={(e) => setEspForm({ ...espForm, estado: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm font-semibold`}>
                  <option value="PENDIENTE">PENDIENTE VERIFICAR</option>
                  <option value="EVOLUCION CARGADA">EVOLUCIÓN CARGADA</option>
                  <option value="SIN EVOLUCION">SIN EVOLUCIÓN</option>
                  <option value="REALIZADO">REALIZADO</option>
                </select>
              </div>
              <div>
                <label className="text-zinc-500">Observaciones</label>
                <input value={espForm.observaciones} onChange={(e) => setEspForm({ ...espForm, observaciones: e.target.value })} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setShowEspModal(false)} className={`${btnSecondary} px-4 py-2 text-sm`}>Cancelar</button>
              <button type="submit" className={`${btnPrimary} px-5 py-2 text-sm`}>Guardar</button>
            </div>
          </form>
        </div>
      )}
        {/* ==================== MODAL AUDITORÍA (SOLO ADMIN / SUPERADMIN) ==================== */}
      {showAuditModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className={`${cardCls} max-w-4xl w-full p-6 space-y-4 max-h-[85vh] flex flex-col shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>Historial de Auditoría (Últimos 50 movimientos)</h2>
                <p className="text-xs text-zinc-500">Registro automático e inmutable de altas, modificaciones y bajas lógicas.</p>
              </div>
              <button onClick={() => setShowAuditModal(false)} className={`${btnSecondary} p-2`}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 border rounded-xl border-black/10 dark:border-white/10">
              {loadingAudit ? (
                <div className="p-8 text-center text-xs text-zinc-500">Cargando registros de auditoría...</div>
              ) : auditLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-zinc-500">No hay registros en audit_log todavía.</div>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className={`uppercase text-[10px] tracking-wider border-b ${darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-500 border-black/[0.06]'}`}>
                    <tr>
                      <th className="p-3">Fecha / Hora</th>
                      <th className="p-3">Usuario</th>
                      <th className="p-3">Tabla</th>
                      <th className="p-3">Acción</th>
                      <th className="p-3">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
                    {auditLogs.map((log) => {
                      const d = log.datos_nuevos || log.datos_anteriores || {};
                      const resumen = d.nro_siniestro
                        ? `Siniestro: ${d.nro_siniestro}${d.apellido_nombre ? ` — ${d.apellido_nombre}` : ''}${d.estado_autorizacion ? ` (${d.estado_autorizacion})` : ''}`
                        : log.registro_id || '—';
                      return (
                        <tr key={log.id}>
                          <td className="p-3 whitespace-nowrap font-mono text-[11px]">
                            {new Date(log.created_at).toLocaleString('es-AR')}
                          </td>
                          <td className="p-3 font-medium">{log.usuario_email || 'Sistema'}</td>
                          <td className="p-3 uppercase font-mono text-[11px]">{log.tabla}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              log.accion === 'INSERT'
                                ? 'bg-[#34C759]/15 text-[#248A3D]'
                                : log.accion === 'SOFT_DELETE' || log.accion === 'HARD_DELETE'
                                ? 'bg-[#FF3B30]/15 text-[#FF3B30]'
                                : 'bg-[#3D5AFE]/15 text-[#3D5AFE]'
                            }`}>
                              {log.accion}
                            </span>
                          </td>
                          <td className="p-3 text-zinc-500">{resumen}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL SOBRE DE TRAZABILIDAD Y CIRUGÍA (A4 ROTADO 180°) ==================== */}
      {sobreCirugia && (
        <SobreCirugiaModal
          cirugia={sobreCirugia}
          ingreso={findIngreso(sobreCirugia.nroSiniestro)}
          logoUrl={logoUrl}
          defaultLogoB64={POLICLINICA_DEFAULT_LOGO}
          ortopediasMemoria={Array.from(
            new Set([
              ...savedOrtopedias,
              ...cirugias.map((x) => (x.ortopedia || '').trim().toUpperCase()).filter(Boolean),
            ])
          )}
          onClose={() => setSobreCirugia(null)}
          onSaveOrtopedia={updateCxOrtopedia}
          darkMode={darkMode}
          cardCls={cardCls}
          inputCls={inputCls}
          btnPrimary={btnPrimary}
          btnSecondary={btnSecondary}
        />
      )}

      {showPmiScannerModal && (
        <PmiScannerModal
          onClose={() => setShowPmiScannerModal(false)}
          onCreateIngresos={handleCreateIngresosFromPmi}
          onOpenFormWithDraft={(draft) => {
            setEditingIng(null);
            setIngForm({ ...EMPTY_INGRESO, ...draft });
            setShowPmiScannerModal(false);
            setShowIngModal(true);
          }}
          artCatalog={artCatalog}
          darkMode={darkMode}
          cardCls={cardCls}
          inputCls={inputCls}
          btnPrimary={btnPrimary}
          btnSecondary={btnSecondary}
          showToast={showToast}
        />
      )}

      {/* ==================== MODAL EXPORTAR EXCEL POR ART Y PERÍODO ==================== */}
      {showExportModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <form
            onSubmit={handleExportExcel}
            className={`${cardCls} animate-modal-enter max-w-md w-full p-6 space-y-4 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#34C759]/15 text-[#34C759] flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h2 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                    Exportar Planilla Excel
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Genera libro con 3 hojas: Ingresos, Cirugías OYT y Especialistas
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setShowExportModal(false)} className={`${btnSecondary} p-2`}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-500 font-medium">ART / Compañía de Seguros</label>
                <select
                  value={exportFilter.art}
                  onChange={(e) => setExportFilter({ ...exportFilter, art: e.target.value })}
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm font-semibold`}
                >
                  <option value="TODAS">TODAS LAS ART / SEGUROS</option>
                  {artCatalog.map((a) => (
                    <option key={a.id} value={a.nombre}>
                      {a.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-zinc-500 font-medium">Desde fecha</label>
                  <input
                    type="date"
                    value={exportFilter.dateFrom}
                    onChange={(e) => setExportFilter({ ...exportFilter, dateFrom: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500 font-medium">Hasta fecha</label>
                  <input
                    type="date"
                    value={exportFilter.dateTo}
                    onChange={(e) => setExportFilter({ ...exportFilter, dateTo: e.target.value })}
                    className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportFilter.onlyActivos}
                    onChange={(e) => setExportFilter({ ...exportFilter, onlyActivos: e.target.checked })}
                  />
                  Excluir pacientes ya dados de ALTA
                </label>
                <button
                  type="button"
                  onClick={() => setExportFilter((p) => ({ ...p, dateFrom: '', dateTo: '' }))}
                  className="text-[11px] font-semibold text-[#3D5AFE] hover:underline"
                >
                  Todo el histórico
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setShowExportModal(false)} className={`${btnSecondary} px-4 py-2 text-sm`}>
                Cancelar
              </button>
              <button type="submit" className="bg-[#34C759] hover:bg-[#2DB84D] text-white font-semibold rounded-xl px-5 py-2 text-sm inline-flex items-center gap-1.5 shadow-sm transition">
                <Download className="w-4 h-4" /> Descargar Excel (.xls)
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Ventana flotante y notificación al recibir mensajes del chat (oculta para Quirófano) */}
      {!isQuirofano && (
        <FloatingChatAlert
          session={session}
          darkMode={darkMode}
          onOpenChatTab={() => setActiveTab('chat_interno')}
        />
      )}
    </div>
  );
}
