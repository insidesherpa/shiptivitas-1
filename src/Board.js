import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      clients: {
        backlog: this.getClients(),
        inProgress: [],
        complete: [],
      }
    };
    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    };
  }

  componentDidMount() {
    this.drake = Dragula([
      this.swimlanes.backlog.current,
      this.swimlanes.inProgress.current,
      this.swimlanes.complete.current,
    ]);

    this.drake.on('drop', () => {
      this.setState(previousState => {
        const allClients = [
          ...previousState.clients.backlog,
          ...previousState.clients.inProgress,
          ...previousState.clients.complete,
        ];
        const clientsById = {};
        allClients.forEach(client => { clientsById[client.id] = client; });

        const readLane = (container, status) =>
          Array.from(container.children).map(card => ({
            ...clientsById[card.getAttribute('data-id')],
            status,
          })).filter(client => client.id);

        return {
          clients: {
            backlog: readLane(this.swimlanes.backlog.current, 'backlog'),
            inProgress: readLane(this.swimlanes.inProgress.current, 'in-progress'),
            complete: readLane(this.swimlanes.complete.current, 'complete'),
          }
        };
      });
    });
  }

  componentWillUnmount() {
    if (this.drake) this.drake.destroy();
  }

  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix'],
      ['6','Boehm and Sons','Automated Systematic Paradigm'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude'],
      ['10','Romaguera Inc','Managed Foreground Toolset'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability'],
      ['13','Borer LLC','Profit-Focused Incremental Orchestration'],
      ['14','Emmerich-Ankunding','User-Centric Stable Extranet'],
      ['15','Willms-Abbott','Progressive Bandwidth-Monitored Access'],
      ['16','Brekke PLC','Intuitive User-Facing Customerloyalty'],
      ['17','Bins, Toy and Klocko','Integrated Assymetric Software'],
      ['18','Hodkiewicz-Hayes','Programmable Systematic Securedline'],
      ['19','Murphy, Lang and Ferry','Organized Explicit Access'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: 'backlog',
    }));
  }

  renderSwimlane(name, clients, ref) {
    return <Swimlane name={name} clients={clients} dragulaRef={ref} />;
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane('Backlog', this.state.clients.backlog, this.swimlanes.backlog)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('In Progress', this.state.clients.inProgress, this.swimlanes.inProgress)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('Complete', this.state.clients.complete, this.swimlanes.complete)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}