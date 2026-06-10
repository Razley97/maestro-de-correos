import { Col, Divider, Input, Row } from 'antd';
import callIcon from '../../../Assets/icons/call.svg';
import { FacebookIcon } from '../../../Assets/icons/facebook_icon';
import { InstagramIcon } from '../../../Assets/icons/instagram_icon';
import { LinkedinIcon } from '../../../Assets/icons/linkedin_icon';
import { YoutubeIcon } from '../../../Assets/icons/youtube_icon';
import './index.scss';

import gamaLogo from '../../../Assets/images/gama-logo.svg';
import gamaPa from '../../../Assets/images/gama-patrocinador.png';

export const LandingFooterComponent = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="landing-footer" data-render="LandingFooterComponent">
      <div
        style={{
          padding: '40px 30px 20px 30px',
        }}
      >
        <Row justify="center">
          <Col xs={24} md={12} lg={5} className="footerMenuItemHome">
            <div>
              <img src={gamaLogo} alt="gamaLogo" />
            </div>

            <div
              style={{
                marginTop: '40px',
              }}
            >
              <a className="media" href="https://www.facebook.com/gamaleasing2013">
                <FacebookIcon />
              </a>
              <a className="media" href="https://www.instagram.com/gamaleasing/">
                <InstagramIcon />
              </a>
              <a className="media" href="https://www.linkedin.com/company/gamaleasing">
                <LinkedinIcon />
              </a>
              <a className="media" href="https://www.youtube.com/@gamamobility">
                <YoutubeIcon />
              </a>
            </div>

            <div
              style={{
                marginTop: '40px',
              }}
            >
              <img
                src={gamaPa}
                alt="gamaLogo"
                style={{
                  width: '106px',
                  height: '58px',
                }}
              />
            </div>
          </Col>

          <Col xs={24} md={12} lg={5} className="footerMenuItemHome">
            <div>
              <strong>Empresa</strong>
            </div>

            <div className="footSubmenuGroupItem">
              <a href="https://gamamobility.cl/">Gama Mobility</a>
              <a href="https://gamaleasing.cl/">Gama Leasing</a>
              <a href="https://tripp.cl">Tripp</a>
              <a href="https://www.gamarent.cl/">Rent a Car</a>
              <a href="https://gamaleasing.cl/usados">Gama Usados</a>
              <a href="https://gamamobility.cl/mobilityUS">Nosotros</a>
            </div>
          </Col>

          <Col xs={24} md={12} lg={5} className="footerMenuItemHome">
            <div>
              <strong>Información</strong>
            </div>
            <div className="footSubmenuGroupItem">
              <a href="https://www.gamaleasing.cl/branches">Sucursales</a>
              <a href={process.env.REACT_APP_PSS_FRONT_URL}>Siniestros</a>
              <a href="https://www.gamaleasing.cl/payment">Pagos Online</a>
              <a href="https://www.gamaleasing.cl/FAQ">Preguntas Frecuentes</a>
              <a href="https://www.gamaleasing.cl/posts">Publicaciones</a>
              <a href="https://gamaleasing.trabajando.cl/">¡Trabaja con nosotros!</a>
            </div>
          </Col>

          <Col xs={24} md={12} lg={5} className="footerMenuItemHome">
            <div>
              <strong>¿Quieres saber más?</strong>
            </div>

            <div
              style={{
                marginTop: '12px',
              }}
            >
              <div>
                <span>Comunícate a nuestro call center</span>
              </div>

              <div>
                <strong className="phone-number">
                  <img src={callIcon} alt="callIcon" /> 600 586 8686
                </strong>
              </div>
            </div>
          </Col>
        </Row>
        <Row justify="center">
          <Divider style={{ backgroundColor: '#262626' }}></Divider>
        </Row>
        <Row justify="center">
          <Col xs={24} lg={12} className="footerBottomMenuLeft">
            <a href="https://gamaleasing.cl/legalWarning">Avisos Legales</a>
            <span>|</span>
            <a href="https://gamaleasing.cl/privacyPolices">Políticas de Privacidad</a>
            <span>|</span>
            <a href="https://gamaleasing.cl/complaints">Canal de Denuncias</a>
          </Col>
          <Col xs={24} lg={12} className="footerBottomMenuRight">
            © {year} GAMALEASING. Todos los derechos reservados.
          </Col>
        </Row>
      </div>
    </footer>
  );
};
