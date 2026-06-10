import { Col, Divider, Row } from 'antd';
import { FacebookIcon } from '../../Assets/icons/facebook_icon';
import { InstagramIcon } from '../../Assets/icons/instagram_icon';
import { LinkedinIcon } from '../../Assets/icons/linkedin_icon';
import { YoutubeIcon } from '../../Assets/icons/youtube_icon';
import GamaIcon from '../../Assets/images/gama-logo.svg';
import './footer.css';

export const FooterComponent = () => {
  const year = new Date().getFullYear();
  return (
    <footer data-render="FooterComponent">
      <div
        style={{
          padding: '40px 30px 20px 30px',
        }}
      >
        <Row justify="center">
          <Col xs={24} className="footerMenuItem">
            <div>
              <img src={GamaIcon} alt="gamaLogo" />
            </div>

            <div>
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
