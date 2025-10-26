// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title VotingSystem
 * @dev Децентрализованная система голосования
 */
contract VotingSystem {
    struct Proposal {
        uint256 id;
        string title;
        string description;
        string[] options;
        uint256[] voteCounts;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        address creator;
        mapping(address => bool) hasVoted;
        mapping(address => uint256) voterChoice;
    }

    uint256 public proposalCount;
    mapping(uint256 => Proposal) public proposals;
    
    event ProposalCreated(
        uint256 indexed proposalId,
        string title,
        address indexed creator,
        uint256 endTime
    );
    
    event Voted(
        uint256 indexed proposalId,
        address indexed voter,
        uint256 optionIndex
    );
    
    event ProposalEnded(uint256 indexed proposalId);

    /**
     * @dev Создать новое голосование
     * @param _title Заголовок голосования
     * @param _description Описание голосования
     * @param _options Варианты для голосования
     * @param _duration Продолжительность голосования в секундах
     */
    function createProposal(
        string memory _title,
        string memory _description,
        string[] memory _options,
        uint256 _duration
    ) external returns (uint256) {
        require(_options.length >= 2, "Minimum 2 options required");
        require(_options.length <= 10, "Maximum 10 options allowed");
        require(_duration >= 60, "Minimum duration is 60 seconds");
        require(bytes(_title).length > 0, "Title cannot be empty");

        uint256 proposalId = proposalCount++;
        Proposal storage newProposal = proposals[proposalId];
        
        newProposal.id = proposalId;
        newProposal.title = _title;
        newProposal.description = _description;
        newProposal.options = _options;
        newProposal.voteCounts = new uint256[](_options.length);
        newProposal.startTime = block.timestamp;
        newProposal.endTime = block.timestamp + _duration;
        newProposal.isActive = true;
        newProposal.creator = msg.sender;

        emit ProposalCreated(proposalId, _title, msg.sender, newProposal.endTime);
        
        return proposalId;
    }

    /**
     * @dev Проголосовать за вариант
     * @param _proposalId ID голосования
     * @param _optionIndex Индекс выбранного варианта
     */
    function vote(uint256 _proposalId, uint256 _optionIndex) external {
        Proposal storage proposal = proposals[_proposalId];
        
        require(proposal.isActive, "Proposal is not active");
        require(block.timestamp <= proposal.endTime, "Voting period has ended");
        require(!proposal.hasVoted[msg.sender], "Already voted");
        require(_optionIndex < proposal.options.length, "Invalid option");

        proposal.hasVoted[msg.sender] = true;
        proposal.voterChoice[msg.sender] = _optionIndex;
        proposal.voteCounts[_optionIndex]++;

        emit Voted(_proposalId, msg.sender, _optionIndex);
    }

    /**
     * @dev Завершить голосование (может вызвать только создатель)
     * @param _proposalId ID голосования
     */
    function endProposal(uint256 _proposalId) external {
        Proposal storage proposal = proposals[_proposalId];
        
        require(proposal.isActive, "Proposal already ended");
        require(
            msg.sender == proposal.creator || block.timestamp > proposal.endTime,
            "Only creator can end early or wait for time to expire"
        );

        proposal.isActive = false;
        emit ProposalEnded(_proposalId);
    }

    /**
     * @dev Получить информацию о голосовании
     * @param _proposalId ID голосования
     */
    function getProposal(uint256 _proposalId) 
        external 
        view 
        returns (
            uint256 id,
            string memory title,
            string memory description,
            string[] memory options,
            uint256[] memory voteCounts,
            uint256 startTime,
            uint256 endTime,
            bool isActive,
            address creator
        ) 
    {
        Proposal storage proposal = proposals[_proposalId];
        return (
            proposal.id,
            proposal.title,
            proposal.description,
            proposal.options,
            proposal.voteCounts,
            proposal.startTime,
            proposal.endTime,
            proposal.isActive,
            proposal.creator
        );
    }

    /**
     * @dev Проверить, голосовал ли адрес
     * @param _proposalId ID голосования
     * @param _voter Адрес голосующего
     */
    function hasVoted(uint256 _proposalId, address _voter) 
        external 
        view 
        returns (bool) 
    {
        return proposals[_proposalId].hasVoted[_voter];
    }

    /**
     * @dev Получить выбор голосующего
     * @param _proposalId ID голосования
     * @param _voter Адрес голосующего
     */
    function getVoterChoice(uint256 _proposalId, address _voter) 
        external 
        view 
        returns (uint256) 
    {
        require(
            proposals[_proposalId].hasVoted[_voter],
            "Voter has not voted"
        );
        return proposals[_proposalId].voterChoice[_voter];
    }

    /**
     * @dev Получить общее количество голосов
     * @param _proposalId ID голосования
     */
    function getTotalVotes(uint256 _proposalId) 
        external 
        view 
        returns (uint256) 
    {
        uint256[] memory counts = proposals[_proposalId].voteCounts;
        uint256 total = 0;
        for (uint256 i = 0; i < counts.length; i++) {
            total += counts[i];
        }
        return total;
    }

    /**
     * @dev Получить победившую опцию
     * @param _proposalId ID голосования
     */
    function getWinningOption(uint256 _proposalId) 
        external 
        view 
        returns (uint256 winningOption, uint256 winningVoteCount) 
    {
        Proposal storage proposal = proposals[_proposalId];
        
        winningVoteCount = 0;
        for (uint256 i = 0; i < proposal.voteCounts.length; i++) {
            if (proposal.voteCounts[i] > winningVoteCount) {
                winningVoteCount = proposal.voteCounts[i];
                winningOption = i;
            }
        }
        
        return (winningOption, winningVoteCount);
    }
}